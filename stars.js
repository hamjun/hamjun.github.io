const board = document.querySelector('#board')
const score = document.querySelector('#score')
const again = document.querySelector('#again')
let first, solved

function newPuzzle() {
  first = null
  solved = false
  score.textContent = 'Pick a star to start.'
  board.replaceChildren()
  // Plant a solvable two-by-two square, even if other answers also exist.
  const values = Array.from({length:9}, () => 1 + Math.floor(Math.random()*8))
  const origin = [0,1,3,4][Math.floor(Math.random()*4)]
  const group = [1,2,3,4]
  for (const offset of [0,1,3,4]) {
    values[origin+offset] = group.splice(Math.floor(Math.random()*group.length),1)[0]
  }
  values.forEach((value,index) => {
    const star = document.createElement('button')
    star.textContent = value
    star.setAttribute('aria-label', value + ', row ' + (1+Math.floor(index/3)) + ', column ' + (index%3+1))
    star.onclick = () => choose(index)
    board.append(star)
  })
}
function choose(index) {
  if (solved) return
  const cells = Array.from(board.children)
  cells.forEach(cell => cell.className = '')
  if (first === null) {
    first = index
    cells[index].className = 'picked'
    score.textContent = 'Pick the opposite corner.'
    return
  }
  const left = Math.min(first%3,index%3), right = Math.max(first%3,index%3)
  const top = Math.floor(Math.min(first,index)/3), bottom = Math.floor(Math.max(first,index)/3)
  let sum = 0
  for(let y=top;y<=bottom;y++) for(let x=left;x<=right;x++) {
    const cell = cells[3*y+x]
    sum += Number(cell.textContent)
    cell.className = 'picked'
  }
  first = null
  solved = sum === 10
  score.textContent = solved ? 'Perfect ten! ✦' : 'That’s ' + sum + '. Try again!'
}
again.onclick = newPuzzle
newPuzzle()

// Only show the fixed US store URL once Apple returns this app publicly.
async function checkListing() {
  for (const path of ['us/lookup?id=6836233886','lookup?id=6836233886&country=US&entity=software']) {
    try {
      const response = await fetch('https://itunes.apple.com/' + path, {
        referrerPolicy:'no-referrer', signal:AbortSignal.timeout(8000)
      })
      if (!response.ok) continue
      const data = await response.json()
      if (data.results.some(app => app.trackId === 6836233886 && app.kind === 'software')) {
        document.querySelector('#store').hidden = false
      }
      return
    } catch { /* Keep the demo available even if Apple is unreachable. */ }
  }
}
checkListing()
