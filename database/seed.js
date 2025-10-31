import { createClient } from '@supabase/supabase-js';
import { faker } from '@faker-js/faker';
import 'dotenv/config';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SERVICE_ROLE_KEY
);

console.log(' Iniciando carga de datos...');

// ============================
//  LIMPIAR TABLAS
// ============================
async function limpiarTablas() {
  console.log(' Limpiando tablas...');
  const tablas = [
    'detalle_pedidos',
    'pedidos',
    'carritos',
    'productos',
    'categorias',
    'clientes',
  ];

  for (const tabla of tablas) {
    const { error } = await supabase.from(tabla).delete().neq('id', 0);
    if (error) console.error(`⚠️ Error al limpiar ${tabla}:`, error.message);
  }
  console.log(' Tablas limpiadas correctamente.');
}

// ============================
//  CATEGORÍAS
// ============================
async function insertarCategorias() {
  const nombresCategorias = [
    'Helados', 'Cafés', 'Postres', 'Snacks', 'Smoothies'
  ];

  const categorias = nombresCategorias.map(nombre => ({
    nombre,
    descripcion: faker.commerce.productDescription(),
  }));

  const { data, error } = await supabase.from('categorias').insert(categorias).select();
  if (error) throw error;
  console.log(' Categorías insertadas:', categorias.length);
  return data;
}

// ============================
//  PRODUCTOS
// ============================
async function insertarProductos(categorias) {
  const productos = Array.from({ length: 30 }).map(() => ({
    nombre: faker.commerce.productName(),
    descripcion: faker.commerce.productDescription(),
    sabor: faker.commerce.productMaterial(),
    precio: parseFloat(faker.commerce.price({ min: 5, max: 50 })),
    imagen_url: faker.image.url(),
    stock: faker.number.int({ min: 5, max: 200 }),
    estado: faker.helpers.arrayElement(['Disponible', 'Agotado']),
    categoria_id: faker.helpers.arrayElement(categorias).id,
  }));

  const { data, error } = await supabase.from('productos').insert(productos).select();
  if (error) throw error;
  console.log(' 30 productos insertados.');
  return data;
}

// ============================
//CLIENTES
// ============================
async function insertarClientes() {
  const clientes = Array.from({ length: 30 }).map(() => ({
    nombre: faker.person.fullName(),
    telefono: faker.phone.number({ style: 'national' }),
    correo: faker.internet.email(),
    direccion: faker.location.streetAddress(),
    referencia: faker.location.secondaryAddress(),
  }));

  const { data, error } = await supabase.from('clientes').insert(clientes).select();
  if (error) throw error;
  console.log(' 30 clientes insertados.');
  return data;
}

// ============================
//  PEDIDOS Y DETALLES
// ============================
async function insertarPedidos(clientes, productos) {
  for (let i = 0; i < 30; i++) {
    const cliente = faker.helpers.arrayElement(clientes);
    const metodo_pago = faker.helpers.arrayElement(['Efectivo', 'Yape', 'Plin']);
    const estado = faker.helpers.arrayElement(['Pendiente', 'Preparando', 'En camino', 'Entregado']);
    const direccion_entrega = cliente.direccion;

    const { data: pedido, error: errorPedido } = await supabase
      .from('pedidos')
      .insert([{
        cliente_id: cliente.id,
        total: 0,
        direccion_entrega,
        metodo_pago,
        estado,
        nota: faker.lorem.sentence(),
      }])
      .select()
      .single();

    if (errorPedido) throw errorPedido;

    // Insertar entre 1 y 4 detalles por pedido
    const detalles = Array.from({ length: faker.number.int({ min: 1, max: 4 }) }).map(() => {
      const producto = faker.helpers.arrayElement(productos);
      const cantidad = faker.number.int({ min: 1, max: 5 });
      const subtotal = parseFloat((cantidad * producto.precio).toFixed(2));

      return {
        pedido_id: pedido.id,
        producto_id: producto.id,
        cantidad,
        subtotal,
      };
    });

    const { error: errorDetalle } = await supabase.from('detalle_pedidos').insert(detalles);
    if (errorDetalle && !errorDetalle.message.includes('duplicate key')) {
      console.error(' Error al insertar detalle:', errorDetalle.message);
    }
  }

  console.log('30 pedidos insertados.');
}

// ============================
//  CARRITOS
// ============================
async function insertarCarritos(productos) {
  const carritos = Array.from({ length: 30 }).map(() => ({
    session_id: faker.string.uuid(),
    producto_id: faker.helpers.arrayElement(productos).id,
    cantidad: faker.number.int({ min: 1, max: 5 }),
  }));

  const { error } = await supabase.from('carritos').insert(carritos);
  if (error) throw error;
  console.log(' 30 carritos insertados.');
}

// ============================
//  EJECUCIÓN PRINCIPAL
// ============================
(async () => {
  try {
    await limpiarTablas();
    const categorias = await insertarCategorias();
    const productos = await insertarProductos(categorias);
    const clientes = await insertarClientes();
    await insertarPedidos(clientes, productos);
    await insertarCarritos(productos);
    console.log('🎉 Carga de datos completada con éxito.');
  } catch (error) {
    console.error('🚨 Error al insertar datos:', error.message);
  }
})();
