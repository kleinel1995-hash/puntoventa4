"use strict";

(function(){

    const permisosTodos = [
        "dashboard","ventas","productos","inventario","clientes",
        "reportes","gastos","cotizaciones","configuracion"
    ];

    const paginas = {
        "dashboard.html":"dashboard",
        "nueva_venta.html":"ventas",
        "index.html":"ventas",
        "productos.html":"productos",
        "inventario.html":"inventario",
        "clientes.html":"clientes",
        "ventas.html":"ventas",
        "cotizaciones.html":"cotizaciones",
        "reportes.html":"reportes",
        "gastos.html":"gastos",
        "configuracion.html":"configuracion"
    };

    const rutas = {
        dashboard:"dashboard.html",
        ventas:"nueva_venta.html",
        productos:"productos.html",
        inventario:"inventario.html",
        clientes:"clientes.html",
        reportes:"reportes.html",
        gastos:"gastos.html",
        cotizaciones:"cotizaciones.html",
        configuracion:"configuracion.html"
    };

    function leer(key, defecto){
        try{
            return JSON.parse(localStorage.getItem(key)) ?? defecto;
        }catch(e){
            return defecto;
        }
    }

    function salir(){
        localStorage.removeItem("usuarioActualPOS");
        localStorage.removeItem("sesionPOS");
        location.replace("login.html");
    }

    let sesion = leer("usuarioActualPOS", null);

    if(!sesion || !sesion.usuario){
        salir();
        return;
    }

    // Consultar los permisos más recientes del usuario.
    const usuarios = leer("usuariosPOS", []);
    const usuarioActual = usuarios.find(u =>
        String(u.usuario || "").toLowerCase() ===
        String(sesion.usuario).toLowerCase()
    );

    // Si el administrador eliminó la cuenta, cerrar la sesión.
    if(!usuarioActual){
        alert("Esta cuenta ya no está registrada.");
        salir();
        return;
    }

    // Usar siempre el rol y los permisos actuales.
    sesion.nombre = usuarioActual.nombre || sesion.nombre;
    sesion.rol = usuarioActual.rol || "Cajero";

    let permisos = Array.isArray(usuarioActual.permisos)
        ? usuarioActual.permisos.filter(p => permisosTodos.includes(p))
        : [];

    if(sesion.rol === "Administrador"){
        permisos = [...permisosTodos];
    }

    sesion.permisos = permisos;

    localStorage.setItem("usuarioActualPOS", JSON.stringify(sesion));
    localStorage.setItem("sesionPOS", JSON.stringify(sesion));

    const archivo = location.pathname.split("/").pop().toLowerCase();
    const requerido = paginas[archivo];

    if(requerido && !permisos.includes(requerido)){
        const primera = permisosTodos.find(p => permisos.includes(p));

        alert("Acceso denegado. No tienes permiso para entrar en esta sección.");

        if(primera && rutas[primera]){
            location.replace(rutas[primera]);
        }else{
            salir();
        }
        return;
    }

    function aplicarMenu(){

        document.querySelectorAll(".menu-item").forEach(item => {

            const texto = (item.innerText || "")
                .trim()
                .toLowerCase();

            const equivalencias = {
                "nueva venta":"ventas",
                "dashboard":"dashboard",
                "productos":"productos",
                "inventario":"inventario",
                "clientes":"clientes",
                "ventas":"ventas",
                "cotizaciones":"cotizaciones",
                "reportes":"reportes",
                "gastos":"gastos",
                "configuración":"configuracion",
                "configuracion":"configuracion"
            };

            const permiso = equivalencias[texto];

            if(permiso && !permisos.includes(permiso)){
                item.style.display = "none";
            }
        });

        document.querySelectorAll("a[href]").forEach(enlace => {
            const destino = (enlace.getAttribute("href") || "")
                .split("/")
                .pop()
                .toLowerCase();

            const permiso = paginas[destino];

            if(permiso && !permisos.includes(permiso)){
                enlace.style.display = "none";
            }
        });
    }

    if(document.readyState === "loading"){
        document.addEventListener("DOMContentLoaded", aplicarMenu);
    }else{
        aplicarMenu();
    }

    window.cerrarSesionPOS = salir;

})();