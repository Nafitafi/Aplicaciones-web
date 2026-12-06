function moveSnake(board, direction) {
    // Encontrar la posición de la cabeza de la serpiente ('O', no 'M')
    let headRow = -1, headCol = -1;
    for (let i = 0; i < board.length; i++) {
        const col = board[i].indexOf('O'); 
        if (col !== -1) {
            headRow = i;
            headCol = col;
            break;
        }
    }
    

    // Definir los movimientos posibles según la dirección
    const moves = {
        'U': [-1, 0],
        'D':[1, 0],
        'L': [0, -1],
        'R': [0, 1]
    };

    // Calcular la nueva posición de la cabeza de la serpiente según la dirección
    const [dRow, dCol] = moves[direction]; 
    const nextRow = headRow + dRow;
    const nextCol = headCol + dCol;

    if (
        nextRow < 0 ||
        nextRow >= board.length ||
        nextCol < 0 ||
        nextCol >= board[0].length
    ) {
        return 'crash';
    }
    
    const nextCell = board[nextRow][nextCol];

    if (nextCell === 'o') return 'crash'; // Choca con su cuerpo
    if (nextCell === 'M') return 'eat';   // Atrapa el ratón

    return 'none'; // Avanza a espacio vacío 
}

const board = [
    '·····',
    'M····',
    'O····',
    'o····',
    'o····'
]
console.log(moveSnake(board, 'U'))
// ➞ 'eat'

console.log(moveSnake(board, 'D'))
// ➞ 'crash'

console.log(moveSnake(board, 'L'))
// ➞ 'crash'

console.log(moveSnake(board, 'R'))
// ➞ 'none'