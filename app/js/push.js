/* Avisos por dispositivo; el permiso solo se solicita desde el botón Activar. */
(function(){
  "use strict";
  function support(){return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;}
  function registration(){return navigator.serviceWorker.ready;}
  function current(){return support()?registration().then(function(r){return r.pushManager.getSubscription();}):Promise.resolve(null);}
  function checked(r){if(r.error)throw r.error;return r.data;}
  function enable(){
    if(!support())return Promise.reject(new Error("Este navegador no admite avisos. En iPhone abre la app instalada en la pantalla de inicio (iOS 16.4 o posterior)."));
    if(!window.MJSync||!MJSync.info().gid)return Promise.reject(new Error("Inicia sesión primero."));
    // Sin esperar la red antes de pedir permiso: Safari exige el gesto del usuario.
    return Notification.requestPermission().then(function(permission){
      if(permission!=="granted")throw new Error("Permiso no concedido. Puedes revisarlo en los ajustes del dispositivo.");
      return window.__mjSb.functions.invoke("avisos",{body:{action:"config"}}).then(checked);
    }).then(function(config){
      var key=Uint8Array.from(atob(config.publicKey.replace(/-/g,"+").replace(/_/g,"/")),function(c){return c.charCodeAt(0);});
      return registration().then(function(r){return r.pushManager.getSubscription().then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});});});
    }).then(function(sub){
      return window.__mjSb.from("push_subscriptions").upsert({garden_id:MJSync.info().gid,endpoint:sub.endpoint,keys:sub.toJSON().keys},{onConflict:"endpoint"}).then(checked);
    });
  }
  function disable(){return current().then(function(sub){
    if(!sub)return;
    return window.__mjSb.from("push_subscriptions").delete().eq("endpoint",sub.endpoint).then(checked).then(function(){return sub.unsubscribe();});
  });}
  window.MJPush={support:support,enable:enable,disable:disable};
})();
