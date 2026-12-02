PUNTO DE VENTA — VERSIÓN CORREGIDA CON SUPABASE

1. En Supabase abre SQL Editor.
2. Ejecuta el contenido completo de supabase-setup.sql.
3. Verifica que existan public.pos_app_data y public.pos_productos.
4. supabase-config.js contiene la URL del proyecto y la clave pública Publishable.
5. Sube TODOS los archivos de esta carpeta a tu hosting HTTPS, manteniendo juntos los HTML y los JS.
6. Abre index.html. Entra a Productos y crea una prueba.
7. Abre el sistema en otro navegador/dispositivo: los productos y los datos de los módulos compatibles deben sincronizarse.

CONEXIÓN
- productos.html lee, crea, edita, importa y elimina productos en public.pos_productos.
- Los demás módulos sincronizan sus datos localStorage en public.pos_app_data.
- Realtime está habilitado para ambas tablas.
- localStorage se conserva como caché local.

IMPORTANTE
La clave Publishable/anon es pública y puede estar en el frontend. Nunca uses sb_secret ni service_role.
El SQL de prueba permite acceso amplio a cualquiera que tenga la URL y la clave pública. No uses datos reales de clientes/ventas en producción con estas políticas. Antes de producción hay que implementar Supabase Auth y RLS por usuario/negocio.

Si la tabla pos_app_data ya existe, el SQL la conserva y agrega las políticas/Realtime necesarios.
