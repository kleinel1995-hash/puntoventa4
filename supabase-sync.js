/* Sincronización global del POS usando public.pos_app_data + Realtime.
   Productos se gestionan directamente desde productos.html en public.pos_productos. */
(function () {
  "use strict";
  const KEYS = [
    "productosPOS","inventarioPOS","comprasPOS","ventasPOS","cotizacionesPOS",
    "clientesPOS","gastosPOS","proveedoresPOS","configNegocio","configImpuesto",
    "configImpresora","configPagos","usuariosPOS","cierresPOS","usuarioActualPOS"
  ];
  const FLAG = "__pos_supabase_hydrated_v3";
  const url = String(window.SUPABASE_URL || "").trim();
  const key = String(window.SUPABASE_ANON_KEY || "").trim();
  const table = window.SUPABASE_TABLE || "pos_app_data";
  if (!url || !key || key.startsWith("sb_secret_") || key.startsWith("sb_service_role_")) {
    console.error("POS: configuración pública de Supabase incompleta o insegura."); return;
  }
  function loadSDK() {
    return new Promise((resolve,reject)=>{
      if(window.supabase?.createClient) return resolve();
      const s=document.createElement("script");
      s.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload=resolve; s.onerror=()=>reject(new Error("No se pudo cargar Supabase JS"));
      document.head.appendChild(s);
    });
  }
  loadSDK().then(async()=>{
    const db=window.supabase.createClient(url,key,{realtime:{params:{eventsPerSecond:10}}});
    window.posSupabase=db;
    const nativeSet=Storage.prototype.setItem;
    let remote=false, ready=false, timer=null, chain=Promise.resolve();
    const pending=new Map();
    function apply(k,value){
      remote=true;
      try{nativeSet.call(localStorage,k,JSON.stringify(value));}
      finally{remote=false;}
      window.dispatchEvent(new StorageEvent("storage",{key:k,newValue:JSON.stringify(value),storageArea:localStorage}));
      window.dispatchEvent(new CustomEvent("pos-data-updated",{detail:{key:k,remote:true}}));
    }
    async function flush(){
      if(!ready||!pending.size)return;
      const rows=[...pending].map(([key,value])=>({key,value,updated_at:new Date().toISOString()}));
      pending.clear();
      chain=chain.then(async()=>{
        const {error}=await db.from(table).upsert(rows,{onConflict:"key"});
        if(error){rows.forEach(r=>pending.set(r.key,r.value));console.error("Supabase POS:",error.message);
          window.dispatchEvent(new CustomEvent("pos-sync-status",{detail:{state:"error",message:error.message}}));
        }else window.dispatchEvent(new CustomEvent("pos-sync-status",{detail:{state:"synced"}}));
      });
      await chain;
    }
    if(sessionStorage.getItem(FLAG)!=="1"){
      try{
        const {data,error}=await db.from(table).select("key,value");
        if(error)throw error;
        (data||[]).forEach(r=>{if(KEYS.includes(r.key))apply(r.key,r.value);});
        sessionStorage.setItem(FLAG,"1");
        location.reload(); return;
      }catch(e){console.error("No se pudo descargar la copia inicial:",e.message);}
    }
    ready=true;
    const originalSet=localStorage.setItem.bind(localStorage);
    localStorage.setItem=function(k,v){
      originalSet(k,v);
      if(remote||!KEYS.includes(k))return;
      try{pending.set(k,JSON.parse(v));clearTimeout(timer);timer=setTimeout(flush,300);}
      catch(e){console.warn("Dato local no válido:",k);}
    };
    window.posSyncNow=async()=>{
      KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!==null){try{pending.set(k,JSON.parse(v));}catch(e){}}});
      await flush(); await chain;
      if(pending.size)throw new Error("Hay datos pendientes de sincronizar.");
      return true;
    };
    const channel=db.channel("pos-app-data-live")
      .on("postgres_changes",{event:"*",schema:"public",table},payload=>{
        if(payload.eventType==="DELETE"){
          const k=payload.old?.key;
          if(KEYS.includes(k)){localStorage.removeItem(k);window.dispatchEvent(new CustomEvent("pos-data-updated",{detail:{key:k,remote:true,deleted:true}}));}
        }else if(payload.new&&KEYS.includes(payload.new.key))apply(payload.new.key,payload.new.value);
      }).subscribe(status=>{
        window.dispatchEvent(new CustomEvent("pos-sync-status",{detail:{state:status}}));
      });
    window.posSupabaseRealtime=channel;
    window.dispatchEvent(new CustomEvent("pos-supabase-ready"));
    console.info("POS conectado a Supabase. Sincronización y Realtime activos.");
  }).catch(e=>console.error("Error iniciando Supabase POS:",e));
})();
