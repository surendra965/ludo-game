

// ===== GAME STATE =====
const gameState = {
    mode: null,
    currentPlayer: 0,
    diceValue: 0,
    hasRolled: false,
    consecutiveSixes: 0,
    gameOver: false
}

// ===== PLAYERS =====
const players = [
    {
        name: "Red",
        color: "red",
        startPosition: 0,
        tokens: [
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 }
        ],
        isAI: false
    },
    {
        name: "Green",
        color: "green",
        startPosition: 13,
        tokens: [
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 }
        ],
        isAI: false
    },
    {
        name: "Yellow",
        color: "yellow",
        startPosition: 26,
        tokens: [
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 }
        ],
        isAI: false
    },
    {
        name: "Blue",
        color: "blue",
        startPosition: 39,
        tokens: [
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 },
            { position: -1, inHome: true, inStretch: false, finished: false, stretchPosition: -1 }
        ],
        isAI: false
    }
]

// ===== PATH MAPPINGS =====
const mainPath = [
    [6,1], [6,2], [6,3], [6,4], [6,5],
    [5,6], [4,6], [3,6], [2,6], [1,6], [0,6],
    [0,7], [0,8],
    [1,8], [2,8], [3,8], [4,8], [5,8],
    [6,9], [6,10], [6,11], [6,12], [6,13], [6,14],
    [7,14], [8,14],
    [8,13], [8,12], [8,11], [8,10], [8,9],
    [9,8], [10,8], [11,8], [12,8], [13,8], [14,8],
    [14,7], [14,6],
    [13,6], [12,6], [11,6], [10,6], [9,6],
    [8,5], [8,4], [8,3], [8,2], [8,1], [8,0],
    [7,0], [6,0]
]

const homeStretches = {
    red:    [[7,1], [7,2], [7,3], [7,4], [7,5], [7,6]],
    green:  [[1,7], [2,7], [3,7], [4,7], [5,7], [6,7]],
    yellow: [[7,13], [7,12], [7,11], [7,10], [7,9], [7,8]],
    blue:   [[13,7], [12,7], [11,7], [10,7], [9,7], [8,7]]
}

const safeCells = [0, 8, 13, 21, 26, 34, 39, 47]

const homeBasePositions = {
    red: [[2,2], [2,3], [3,2], [3,3]],
    green: [[2,11], [2,12], [3,11], [3,12]],
    yellow: [[11,11], [11,12], [12,11], [12,12]],
    blue: [[11,2], [11,3], [12,2], [12,3]]
}

// ===== DOM ELEMENTS =====
const board = document.getElementById('board')
const rollBtn = document.getElementById('rollBtn')
const dice = document.getElementById('dice')
const turnIndicator = document.getElementById('turnIndicator')
const gameMessage = document.getElementById('gameMessage')
const gameSetup = document.getElementById('gameSetup')
const gameArea = document.getElementById('gameArea')
const playerStatus = document.getElementById('playerStatus')

// ===== GAME MODE SELECTION =====
document.getElementById('mode1').onclick = () => startGame('1vAI')
document.getElementById('mode2').onclick = () => startGame('2player')
document.getElementById('mode4').onclick = () => startGame('4player')
document.getElementById('resetBtn').onclick = () => resetGame()

function startGame(mode) {
    gameState.mode = mode
    gameState.currentPlayer = 0
    gameState.diceValue = 0
    gameState.hasRolled = false
    gameState.consecutiveSixes = 0
    gameState.gameOver = false

    // Setup players based on mode
    if (mode === '1vAI') {
        players[0].isAI = false
        players[1].isAI = true
        players[2].isAI = false  // Disabled
        players[3].isAI = false  // Disabled
    } else if (mode === '2player') {
        players[0].isAI = false
        players[1].isAI = false
        players[2].isAI = false
        players[3].isAI = false
    } else {
        players.forEach(p => p.isAI = false)
    }

    // Reset all tokens
    players.forEach(player => {
        player.tokens.forEach(token => {
            token.position = -1
            token.inHome = true
            token.inStretch = false
            token.finished = false
            token.stretchPosition = -1
        })
    })

    gameSetup.style.display = 'none'
    gameArea.style.display = 'block'

    createBoard()
    render()
    updateTurnIndicator()
    updatePlayerStatus()
}

function resetGame() {
    gameArea.style.display = 'none'
    gameSetup.style.display = 'block'
}

// ===== BOARD CREATION =====
function createBoard() {
    board.innerHTML = ''

    for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
            const cell = document.createElement('div')
            cell.classList.add('cell')
            cell.dataset.row = row
            cell.dataset.col = col

            const cellType = getCellType(row, col)
            
            if (cellType.class) {
                cell.classList.add(cellType.class)
            }

            if (cellType.isHomeBase) {
                createHomeBase(cell, cellType.color)
            }

            if (cellType.isSafe) {
                cell.classList.add('safe-cell')
            }

            if (cellType.isCenter) {
                createCenterTriangle(cell)
            }

            board.appendChild(cell)
        }
    }
}

function getCellType(row, col) {
    // Home bases (6x6 corners)
    if (row < 6 && col < 6) return { class: 'home-red', isHomeBase: true, color: 'red', isSafe: false }
    if (row < 6 && col > 8) return { class: 'home-green', isHomeBase: true, color: 'green', isSafe: false }
    if (row > 8 && col > 8) return { class: 'home-yellow', isHomeBase: true, color: 'yellow', isSafe: false }
    if (row > 8 && col < 6) return { class: 'home-blue', isHomeBase: true, color: 'blue', isSafe: false }

    // Center (3x3)
    if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
        return { class: 'center', isCenter: true, isSafe: false }
    }

    // Check main path
    const pathIndex = mainPath.findIndex(p => p[0] === row && p[1] === col)
    if (pathIndex !== -1) {
        const isSafe = safeCells.includes(pathIndex)
        let colorClass = 'path-white'

        if (pathIndex === 0) colorClass = 'path-red'
        else if (pathIndex === 13) colorClass = 'path-green'
        else if (pathIndex === 26) colorClass = 'path-yellow'
        else if (pathIndex === 39) colorClass = 'path-blue'

        return { class: colorClass, isSafe }
    }

    // Check home stretches
    if (row === 7 && col >= 1 && col <= 5) {
        return { class: 'stretch-red', isSafe: false }
    }
    if (col === 7 && row >= 1 && row <= 5) {
        return { class: 'stretch-green', isSafe: false }
    }
    if (row === 7 && col >= 9 && col <= 13) {
        return { class: 'stretch-yellow', isSafe: false }
    }
    if (col === 7 && row >= 9 && row <= 13) {
        return { class: 'stretch-blue', isSafe: false }
    }

    return { class: '', isSafe: false }
}

function createHomeBase(cell, color) {
    // Only create inner structure for specific cells
    const positions = homeBasePositions[color]
    const posIndex = positions.findIndex(p => p[0] === parseInt(cell.dataset.row) && p[1] === parseInt(cell.dataset.col))
    
    if (posIndex !== -1 && posIndex === 0) {
        // Create the inner white box in the first position
        cell.innerHTML = '<div class="home-inner">' +
            '<div class="home-circle ' + color + '"></div>' +
            '<div class="home-circle ' + color + '"></div>' +
            '<div class="home-circle ' + color + '"></div>' +
            '<div class="home-circle ' + color + '"></div>' +
            '</div>'
    }
}

function createCenterTriangle(cell) {
    const row = parseInt(cell.dataset.row)
    const col = parseInt(cell.dataset.col)

    // Create 4 triangles in the center
    if (row === 6 && col === 6) {
        cell.innerHTML = '<div class="triangle-red"></div>'
    } else if (row === 6 && col === 8) {
        cell.innerHTML = '<div class="triangle-green"></div>'
    } else if (row === 8 && col === 6) {
        cell.innerHTML = '<div class="triangle-blue"></div>'
    } else if (row === 8 && col === 8) {
        cell.innerHTML = '<div class="triangle-yellow"></div>'
    } else if (row === 7 && col === 7) {
        cell.innerHTML = '<div style="width:100%;height:100%;background:white;"></div>'
    }
}

// ===== HELPER FUNCTIONS =====
function getCellAt(row, col) {
    return document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`)
}

function getHomeBaseCell(playerIndex, tokenIndex) {
    const player = players[playerIndex]
    const positions = homeBasePositions[player.color]
    const [row, col] = positions[tokenIndex]
    return getCellAt(row, col)
}

function getCenterCell(playerIndex) {
    // Position finished tokens in center based on player
    const positions = {
        0: [6, 6],  // Red
        1: [6, 8],  // Green
        2: [8, 8],  // Yellow
        3: [8, 6]   // Blue
    }
    const [row, col] = positions[playerIndex]
    return getCellAt(row, col)
}

// ===== DICE MECHANICS =====
function rollDice() {
    if (gameState.hasRolled || gameState.gameOver) return

    const currentPlayerObj = players[gameState.currentPlayer]
    // Only allow human players to manually roll
    if (currentPlayerObj.isAI) return
    
    executeDiceRoll()
}

function executeDiceRoll() {
    const currentPlayerObj = players[gameState.currentPlayer]
    
    gameState.diceValue = Math.floor(Math.random() * 6) + 1
    gameState.hasRolled = true

    // Animate dice
    dice.classList.add('rolling')
    setTimeout(() => {
        dice.classList.remove('rolling')
        dice.textContent = getDiceEmoji(gameState.diceValue)
    }, 500)

    // Check for triple 6
    if (gameState.diceValue === 6) {
        gameState.consecutiveSixes++
        if (gameState.consecutiveSixes === 3) {
            showMessage("Triple 6! Turn skipped.")
            gameState.consecutiveSixes = 0
            setTimeout(nextTurn, 1500)
            return
        }
    } else {
        gameState.consecutiveSixes = 0
    }

    // Check if any moves are possible
    if (!hasValidMoves()) {
        showMessage("No valid moves!")
        setTimeout(() => {
            if (gameState.diceValue !== 6) {
                nextTurn()
            } else {
                gameState.hasRolled = false
                showMessage("Roll again!")
                if (currentPlayerObj.isAI) {
                    setTimeout(() => executeDiceRoll(), 1000)
                }
            }
        }, 1500)
    }

    render()
}

function getDiceEmoji(value) {
    const diceEmojis = ['', '⚀', '⚁', '', '⚃', '⚄', '⚅']
    return diceEmojis[value] || '🎲'
}

rollBtn.onclick = rollDice

// ===== TOKEN MOVEMENT =====
function canMoveToken(player, tokenIndex, dice) {
    const token = player.tokens[tokenIndex]

    if (token.finished) return false

    if (token.inHome) {
        return dice === 6
    }

    if (!token.inStretch) {
        // Calculate steps from player's start position
        let actualPosition = token.position + dice
        let stepsFromStart
        
        if (actualPosition >= player.startPosition) {
            stepsFromStart = actualPosition - player.startPosition
        } else {
            stepsFromStart = (52 - player.startPosition) + actualPosition
        }
        
        if (stepsFromStart >= 51) {
            const stretchIndex = stepsFromStart - 51
            return stretchIndex < 6
        }
        return true
    } else {
        return (token.stretchPosition + dice) < 6
    }
}

function moveToken(playerIndex, tokenIndex) {
    const player = players[playerIndex]
    const token = player.tokens[tokenIndex]
    const diceValue = gameState.diceValue

    // Can only move own tokens on own turn
    if (playerIndex !== gameState.currentPlayer) return
    if (!gameState.hasRolled) return
    
    // Prevent AI from moving human player's tokens
    const currentPlayerObj = players[gameState.currentPlayer]
    if (currentPlayerObj.isAI && !player.isAI) {
        console.log("AI trying to move human token - blocking")
        return
    }

    // Track if we should give extra turn
    let extraTurn = false

    // Must roll 6 to leave home
    if (token.inHome) {
        if (diceValue === 6) {
            token.inHome = false
            token.position = player.startPosition
            token.stretchPosition = -1
            checkCapture(playerIndex, tokenIndex)

            // Rolling 6 gives extra turn
            gameState.hasRolled = false
            showMessage("Roll again!")

            if (player.isAI) {
                setTimeout(() => executeDiceRoll(), 1000)
            }
            render()
            updatePlayerStatus()
            return
        } else {
            showMessage("Need 6 to move out!")
            return
        }
    }

    if (token.finished) {
        showMessage("Token already finished!")
        return
    }

    // Move along path
    if (!token.inStretch) {
        let newPosition = token.position + diceValue

        // Calculate steps needed to reach home stretch entrance
        // Each player enters home stretch after completing exactly 50 steps from their start position
        let stepsFromStart
        if (newPosition >= player.startPosition) {
            stepsFromStart = newPosition - player.startPosition
        } else {
            stepsFromStart = (52 - player.startPosition) + newPosition
        }

        if (stepsFromStart >= 51) {
            // Enter home stretch
            let stretchIndex = stepsFromStart - 51
            if (stretchIndex < 6) {
                token.inStretch = true
                token.stretchPosition = stretchIndex
                token.position = -1

                if (stretchIndex === 5) {
                    token.finished = true
                    extraTurn = true // Token finished - extra turn!
                    checkWinCondition(playerIndex)
                }
            } else {
                showMessage("Cannot move! Need exact number.")
                return
            }
        } else {
            token.position = newPosition % 52
            checkCapture(playerIndex, tokenIndex)
        }
    } else {
        let newStretchPos = token.stretchPosition + diceValue
        if (newStretchPos < 6) {
            token.stretchPosition = newStretchPos
            if (newStretchPos === 5) {
                token.finished = true
                extraTurn = true // Token finished - extra turn!
                checkWinCondition(playerIndex)
            }
        } else {
            showMessage("Cannot move! Need exact number.")
            return
        }
    }

    // Check if a capture happened (checkCapture sets hasRolled to false)
    const wasCapture = !gameState.hasRolled && diceValue !== 6

    // Handle turn switching
    // Extra turn conditions: rolled 6, captured opponent, or token finished
    if (diceValue === 6 || wasCapture || extraTurn) {
        gameState.hasRolled = false
        gameState.consecutiveSixes = 0
        showMessage("Roll again!")

        if (player.isAI) {
            setTimeout(() => executeDiceRoll(), 1000)
        }
    } else {
        // Normal turn switch
        setTimeout(nextTurn, 500)
    }

    render()
    updatePlayerStatus()
}

function hasValidMoves() {
    const player = players[gameState.currentPlayer]
    const dice = gameState.diceValue

    return player.tokens.some((token, index) => canMoveToken(player, index, dice))
}

// ===== CAPTURE MECHANISM =====
function checkCapture(playerIndex, tokenIndex) {
    const player = players[playerIndex]
    const token = player.tokens[tokenIndex]

    if (token.inStretch || token.finished) return
    if (safeCells.includes(token.position)) return

    players.forEach((otherPlayer, otherIndex) => {
        if (otherIndex === playerIndex) return
        
        // Skip disabled players in 1vAI mode
        if (gameState.mode === '1vAI' && otherIndex > 1) return

        otherPlayer.tokens.forEach((otherToken, otherTokenIndex) => {
            if (otherToken.inHome || otherToken.inStretch || otherToken.finished) return

            if (otherToken.position === token.position) {
                otherToken.inHome = true
                otherToken.position = -1
                otherToken.inStretch = false
                otherToken.stretchPosition = -1

                showMessage(`${player.name} captured ${otherPlayer.name}'s token!`)
                gameState.hasRolled = false
            }
        })
    })
}

// ===== WIN CONDITION =====
function checkWinCondition(playerIndex) {
    const player = players[playerIndex]
    const allFinished = player.tokens.every(token => token.finished)

    if (allFinished) {
        gameState.gameOver = true
        showMessage(`🎉 ${player.name} WINS THE GAME! 🎉`)
        rollBtn.disabled = true

        // Highlight winning tokens
        setTimeout(() => {
            document.querySelectorAll('.token').forEach(token => {
                if (token.classList.contains(player.color)) {
                    token.classList.add('winner')
                }
            })
        }, 500)
    }
    
    // For 1vAI mode, also check if all active players have finished
    if (gameState.mode === '1vAI') {
        const activePlayers = [0, 1]
        const allActiveFinished = activePlayers.every(idx => 
            players[idx].tokens.every(token => token.finished)
        )
        if (allActiveFinished) {
            gameState.gameOver = true
        }
    }
}

// ===== TURN MANAGEMENT =====
function nextTurn() {
    let nextPlayer

    // For 1vAI mode, only toggle between player 0 (human) and player 1 (AI)
    if (gameState.mode === '1vAI') {
        if (gameState.currentPlayer === 0) nextPlayer = 1
        else nextPlayer = 0
    }
    // For 2-player mode, only toggle between player 0 (Red) and player 2 (Yellow)
    else if (gameState.mode === '2player') {
        if (gameState.currentPlayer === 0) nextPlayer = 2
        else if (gameState.currentPlayer === 2) nextPlayer = 0
        else nextPlayer = 0
    }
    // For 4-player mode, cycle through all players
    else {
        nextPlayer = (gameState.currentPlayer + 1) % 4
    }

    gameState.currentPlayer = nextPlayer
    gameState.hasRolled = false
    gameState.diceValue = 0
    gameState.consecutiveSixes = 0

    updateTurnIndicator()
    render()

    // If AI player, auto-roll after delay
    if (players[nextPlayer].isAI && !gameState.gameOver) {
        setTimeout(() => {
            executeDiceRoll()
        }, 1500)
    }
}

// ===== AI LOGIC =====
function aiMove() {
    const player = players[gameState.currentPlayer]
    
    // Safety check: Only AI should auto-move
    if (!player.isAI) {
        console.log("aiMove called but it's human's turn - ignoring")
        return
    }
    
    const dice = gameState.diceValue

    let bestTokenIndex = -1

    // Priority 1: Capture opponent
    for (let i = 0; i < 4; i++) {
        if (canMoveToken(player, i, dice)) {
            if (willCapture(player, i, dice)) {
                bestTokenIndex = i
                break
            }
        }
    }

    // Priority 2: Move token out of home
    if (bestTokenIndex === -1 && dice === 6) {
        for (let i = 0; i < 4; i++) {
            if (player.tokens[i].inHome) {
                bestTokenIndex = i
                break
            }
        }
    }

    // Priority 3: Move token closest to finish
    if (bestTokenIndex === -1) {
        let maxProgress = -1
        for (let i = 0; i < 4; i++) {
            if (canMoveToken(player, i, dice)) {
                const progress = getTokenProgress(player, i)
                if (progress > maxProgress) {
                    maxProgress = progress
                    bestTokenIndex = i
                }
            }
        }
    }

    // If there's a valid move, make it
    if (bestTokenIndex !== -1) {
        setTimeout(() => moveToken(gameState.currentPlayer, bestTokenIndex), 800)
    } else {
        // No valid moves, skip turn
        showMessage("No valid moves for " + player.name + "!")
        setTimeout(() => {
            if (dice !== 6) {
                nextTurn()
            } else {
                // Roll again for 6
                gameState.hasRolled = false
                showMessage(player.name + " rolls again!")
                setTimeout(() => executeDiceRoll(), 1000)
            }
        }, 1500)
    }
}

function willCapture(player, tokenIndex, dice) {
    const token = player.tokens[tokenIndex]
    
    // Calculate new position
    let newPosition
    if (token.inHome) {
        newPosition = player.startPosition
    } else if (!token.inStretch) {
        newPosition = (token.position + dice) % 52
    } else {
        return false
    }

    // Check if any opponent token is at that position
    return players.some((otherPlayer, otherIndex) => {
        if (otherIndex === gameState.currentPlayer) return false
        
        // Skip disabled players in 1vAI mode
        if (gameState.mode === '1vAI' && otherIndex > 1) return false
        
        return otherPlayer.tokens.some(otherToken => {
            return !otherToken.inHome && !otherToken.inStretch && !otherToken.finished && 
                   otherToken.position === newPosition && !safeCells.includes(newPosition)
        })
    })
}

function getTokenProgress(player, tokenIndex) {
    const token = player.tokens[tokenIndex]
    if (token.inHome) return -1
    if (token.finished) return 100
    if (token.inStretch) return 50 + token.stretchPosition
    return ((token.position - player.startPosition + 52) % 52)
}

// ===== RENDERING =====
function render() {
    renderTokens()
    
    // Enable/disable roll button - only human players can click
    const currentPlayerObj = players[gameState.currentPlayer]
    const isHumanTurn = !currentPlayerObj.isAI
    rollBtn.disabled = !isHumanTurn || gameState.hasRolled || gameState.gameOver

    // Auto-move for AI
    if (currentPlayerObj.isAI && gameState.hasRolled && !gameState.gameOver) {
        setTimeout(() => aiMove(), 1000)
    }
}

function renderTokens() {
    // Clear all tokens
    document.querySelectorAll('.token').forEach(t => t.remove())

    // Place each token
    players.forEach((player, playerIndex) => {
        // Skip rendering tokens for disabled players in 1vAI mode
        if (gameState.mode === '1vAI' && playerIndex > 1) return
        
        player.tokens.forEach((token, tokenIndex) => {
            let cell

            if (token.inHome) {
                cell = getHomeBaseCell(playerIndex, tokenIndex)
            } else if (token.finished) {
                cell = getCenterCell(playerIndex)
            } else if (token.inStretch) {
                const coords = homeStretches[player.color][token.stretchPosition]
                cell = getCellAt(coords[0], coords[1])
            } else {
                const coords = mainPath[token.position]
                cell = getCellAt(coords[0], coords[1])
            }

            if (cell) {
                const tokenEl = createTokenElement(player.color, playerIndex, tokenIndex)

                // Only make tokens clickable for human players during their turn
                if (playerIndex === gameState.currentPlayer && 
                    !player.isAI && 
                    gameState.hasRolled && 
                    !gameState.gameOver &&
                    canMoveToken(player, tokenIndex, gameState.diceValue)) {
                    tokenEl.classList.add('clickable')
                    tokenEl.onclick = () => moveToken(playerIndex, tokenIndex)
                }

                cell.appendChild(tokenEl)
            }
        })
    })
}

function createTokenElement(color, playerIndex, tokenIndex) {
    const token = document.createElement('div')
    token.classList.add('token', color)
    token.dataset.player = playerIndex
    token.dataset.token = tokenIndex
    return token
}

// ===== UI UPDATES =====
function updateTurnIndicator() {
    const player = players[gameState.currentPlayer]
    // For 1vAI mode, show simpler turn indicator
    if (gameState.mode === '1vAI') {
        turnIndicator.textContent = `Turn: ${player.name}${player.isAI ? ' (Computer)' : ' (You)'}`
    } else {
        turnIndicator.textContent = `Turn: ${player.name}${player.isAI ? ' (AI)' : ''}`
    }
    turnIndicator.className = 'turn-indicator ' + player.color
}

function updatePlayerStatus() {
    playerStatus.innerHTML = ''
    
    // For 1vAI mode, only show Red and Green
    if (gameState.mode === '1vAI') {
        [0, 1].forEach(index => {
            const player = players[index]
            const finished = player.tokens.filter(t => t.finished).length
            const statusItem = document.createElement('div')
            statusItem.className = `status-item ${player.color}`
            statusItem.textContent = `${player.name}: ${finished}/4 tokens home`
            playerStatus.appendChild(statusItem)
        })
    }
    // For 2-player mode, only show Red and Yellow
    else if (gameState.mode === '2player') {
        [0, 2].forEach(index => {
            const player = players[index]
            const finished = player.tokens.filter(t => t.finished).length
            const statusItem = document.createElement('div')
            statusItem.className = `status-item ${player.color}`
            statusItem.textContent = `${player.name}: ${finished}/4 tokens home`
            playerStatus.appendChild(statusItem)
        })
    }
    // For 4-player mode, show all
    else {
        players.forEach((player, index) => {
            const finished = player.tokens.filter(t => t.finished).length
            const statusItem = document.createElement('div')
            statusItem.className = `status-item ${player.color}`
            statusItem.textContent = `${player.name}: ${finished}/4 tokens home`
            playerStatus.appendChild(statusItem)
        })
    }
}

function showMessage(message) {
    gameMessage.textContent = message
    setTimeout(() => {
        if (gameMessage.textContent === message) {
            gameMessage.textContent = ''
        }
    }, 3000)
}

// ===== INITIALIZE =====
createBoard()
render()