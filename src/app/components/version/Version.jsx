//este jsx, aunque es corto es para la version que aparece en el footer
//o en el login, se hace automaticamente cuando haces
//"git commit -m "(Cualquier comentario para identidicar)" ", esta
//probado, asi que cuando trabajes en este proyecto, se deberia
//poner la ultima actualizacion que fue hecha, igual, esto se puede
//comprobar en git o en la terminal con el comando "git log -1", ahi
//se ve la ultima version de git subida, igual estare monitoriando
//esto de la version, pero para ti pues ya esto esta funcional
//ATT: JUAN DIEGO, suerte
function Version() {
  const versionDate = process.env.NEXT_PUBLIC_VERSION_DATE;

  if (!versionDate) return null;

  const [year, month, day] = versionDate.split("-").map(Number);

  const fecha = new Date(year, month - 1, day).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return <>Versión 4.0 del {fecha}.</>;
}

export default Version;
