-- ==========================================
--  Sistema Delivery de Heladería (Supabase)
-- ==========================================

-------------------------------
-- TABLA: Categorías
-------------------------------
create table if not exists categorias (
  id                bigserial primary key,
  nombre            varchar(100) not null,
  descripcion       text,
  created_at        timestamp not null default now(),
  updated_at        timestamp not null default now(),
  constraint ux_categorias_nombre unique (nombre)
);

-------------------------------
-- TABLA: Productos
-------------------------------
create table if not exists productos (
  id                bigserial primary key,
  nombre            varchar(100) not null,
  descripcion       text,
  sabor             varchar(100),
  precio            numeric(10,2) not null check (precio >= 0),
  imagen_url        varchar(255),
  stock             int not null default 0 check (stock >= 0),
  estado            varchar(20) not null default 'Disponible' check (estado in ('Disponible','Agotado')),
  categoria_id      bigint not null references categorias(id) on delete restrict,
  created_at        timestamp not null default now(),
  updated_at        timestamp not null default now(),
  constraint ux_productos_nombre unique (nombre)
);

create index if not exists ix_productos_categoria on productos(categoria_id);

-------------------------------
-- TABLA: Clientes
-------------------------------
create table if not exists clientes (
  id                bigserial primary key,
  nombre            varchar(100) not null,
  telefono          varchar(20),
  correo            varchar(100),
  direccion         text not null,
  referencia        text,
  fecha_registro    timestamp not null default now(),
  created_at        timestamp not null default now(),
  updated_at        timestamp not null default now(),
  constraint ux_clientes_correo unique (correo)
);

-------------------------------
-- TABLA: Pedidos
-------------------------------
create table if not exists pedidos (
  id                bigserial primary key,
  cliente_id        bigint not null references clientes(id) on delete cascade,
  fecha_pedido      timestamp not null default now(),
  total             numeric(10,2) not null check (total >= 0),
  direccion_entrega text not null,
  metodo_pago       varchar(50) not null check (metodo_pago in ('Efectivo','Yape','Plin')),
  estado            varchar(50) not null default 'Pendiente' check (estado in ('Pendiente','Preparando','En camino','Entregado','Cancelado')),
  nota              text,
  created_at        timestamp not null default now(),
  updated_at        timestamp not null default now()
);

create index if not exists ix_pedidos_cliente on pedidos(cliente_id);

-------------------------------
-- TABLA: Detalle del Pedido
-------------------------------
create table if not exists detalle_pedidos (
  id                bigserial primary key,
  pedido_id         bigint not null references pedidos(id) on delete cascade,
  producto_id       bigint not null references productos(id) on delete restrict,
  cantidad          int not null check (cantidad > 0),
  subtotal          numeric(10,2) not null check (subtotal >= 0),
  created_at        timestamp not null default now(),
  updated_at        timestamp not null default now(),
  constraint ux_detalle_pedido unique (pedido_id, producto_id)
);

create index if not exists ix_detalle_pedido_pedido on detalle_pedidos(pedido_id);
create index if not exists ix_detalle_pedido_producto on detalle_pedidos(producto_id);

-------------------------------
-- TABLA: Carrito (Sesión del cliente sin login)
-------------------------------
create table if not exists carritos (
  id                bigserial primary key,
  session_id        varchar(255) not null, -- ID temporal del visitante (cookie o localStorage)
  producto_id       bigint not null references productos(id) on delete cascade,
  cantidad          int not null check (cantidad > 0),
  fecha_agregado    timestamp not null default now(),
  created_at        timestamp not null default now(),
  updated_at        timestamp not null default now()
);

create index if not exists ix_carritos_sesion on carritos(session_id);
create index if not exists ix_carritos_producto on carritos(producto_id);

-------------------------------
-- VISTAS O FUTURAS EXTENSIONES
-------------------------------
-- En el futuro puedes agregar una vista:
-- create view vista_pedidos_detallados as
-- select p.id, c.nombre as cliente, p.total, p.estado, dp.cantidad, pr.nombre as producto
-- from pedidos p
-- join clientes c on c.id = p.cliente_id
-- join detalle_pedidos dp on dp.pedido_id = p.id
-- join productos pr on pr.id = dp.producto_id;
