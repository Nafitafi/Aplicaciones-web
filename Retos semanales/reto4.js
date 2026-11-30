
function decodeFilename(nombre) {
  // Quita el primer segmento numérico (antes del primer '_')
  const solo = nombre.split('_').slice(1).join('_');
  
  // Quita únicamente la última extensión temporal 
  return solo.split('.').slice(0, -1).join('.');
}

console.log(decodeFilename('2023122512345678_gameAssets.png.tmp'));
// ➞ "gameAssets.png"

console.log(decodeFilename('42_user-data.json.backup'));
// ➞ "user-data.json"

console.log(decodeFilename('987654321_level-1-config.csv.old'));
// ➞ "level-1-config.csv"
