"use strict";

(function(){

    const permisosPorPagina = {
        "dashboard.html": "dashboard",
        "nueva_venta.html": "ventas",
        "index.html": "ventas",
        "productos.html": "productos",
        "inventario.html": "inventario",
        "clientes.html": "clientes",
        "ventas.html": "ventas",
        "cotizaciones.html": "cotizaciones",
        "reportes.html": "reportes",
        "gastos.html": "gastos",
        "configuracion.html": "configuracion"
    };

    const permisosTodos = [
        "dashboard",
        "ventas",
        "productos",
        "inventario",
        "clientes",
        "reportes",
        "gastos",
        "cotizaciones",
        "configuracion"
    ];

    function getLS(key, def){
        try{
            const valor = localStorage.getItem(key);
            return valor === null ? def : (JSON.parse(valor) ?? def);
        }catch(e){
            return def;
        }
    }

    function cerrarSesion(){
        localStorage.removeItem("usuarioActualPOS");
        localStorage.removeItem("sesionPOS");
        location.replace("login.html");
    }

    const sesion = getLS("usuarioActualPOS", null);

    // Si no hay sesión, regresar al login.
    if(!sesion || !sesion.usuario){
        cerrarSesion();
        return;
    }

    let permisos = Array.isArray(sesion.permisos)
        ? sesion.permisos
        : [];

    // Administrador tiene todos los permisos.
    if(sesion.rol === "Administrador"){
        permisos = [...permisosTodos];
    }

    const archivo = location.pathname.split("/").pop().toLowerCase();
    const permisoNecesario = permisosPorPagina[archivo];

    // Si la página requiere permiso y el usuario no lo tiene, bloquear.
    if(permisoNecesario && !permisos.includes(permisoNecesario)){
        const paginaPermitida = permisosTodos.find(p => permisos.includes(p));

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

        alert("Acceso denegado. No tienes permiso para entrar en esta sección.");

        if(paginaPermitida && rutas[paginaPermitida]){
            location.replace(rutas[paginaPermitida]);
        }else{
            cerrarSesion();
        }
        return;
    }

    // Actualizar permisos de la sesión en memoria.
    sesion.permisos = permisos;
    localStorage.setItem("usuarioActualPOS", JSON.stringify(sesion));

    // Ocultar los enlaces del menú que no están autorizados.
    function aplicarPermisosMenu(){
        document.querySelectorAll(".menu-item").forEach(item => {
            const texto = (item.innerText || "").trim().toLowerCase();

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

        // Ocultar elementos de menú que enlacen directamente a páginas.
        document.querySelectorAll("a[href], [onclick]").forEach(elemento => {
            const destino = elemento.getAttribute("href") ||
                (elemento.getAttribute("onclick") || "");

            const archivoDestino = Object.keys(permisosPorPagina).find(nombre =>
                destino.toLowerCase().includes(nombre)
            );

            if(archivoDestino){
                const permiso = permisosPorPagina[archivoDestino];

                if(!permisos.includes(permiso)){
                    elemento.style.display = "none";
                }
            }
        });
    }

    if(document.readyState === "loading"){
        document.addEventListener("DOMContentLoaded", aplicarPermisosMenu);
    }else{
        aplicarPermisosMenu();
    }

    // Función disponible para cerrar sesión desde el menú.
    window.cerrarSesionPOS = cerrarSesion;

})();