const board = document.querySelector('#board')
const score = document.querySelector('#score')
const again = document.querySelector('#again')
const hint = document.querySelector('#hint')
// A mix of pairs, triples and squares, checked for dead ends after every legal move.
const puzzles = [
  [2, 8, 5, 8, 9, 1, 5, 2, 2, 8, 6, 4],
  [6, 4, 9, 1, 2, 5, 7, 9, 2, 1, 3, 1],
  [6, 4, 7, 2, 6, 4, 2, 3, 3, 7, 1, 5],
  [8, 1, 2, 3, 2, 9, 1, 4, 2, 8, 4, 6],
  [4, 6, 5, 1, 4, 1, 3, 1, 6, 9, 3, 7],
  [7, 3, 8, 2, 6, 1, 4, 5, 4, 5, 3, 2]
]
const cols = 4
const row = i => Math.floor(i/cols)
const col = i => i%cols
let round = -1, values, cells, anchor, drag
const frame = document.createElement('div')
frame.id = 'selection'
function resetSelection(){
  anchor = drag = null
  frame.hidden = true
  cells.forEach(cell => cell.classList.remove('picked'))
}
function newPuzzle(){
  round = (round+1)%puzzles.length
  values = puzzles[round].slice()
  cells = values.map((value,i)=>{
    const cell = document.createElement('button')
    cell.textContent = value
    cell.setAttribute('aria-label',value+', row '+(row(i)+1)+', column '+(col(i)+1))
    cell.onclick = e => { if(e.detail===0) tap(i) }
    return cell
  })
  board.replaceChildren(...cells,frame)
  resetSelection()
  hint.disabled = false
  again.textContent = 'New puzzle ↻'
  score.textContent = round === 0 ? 'Try 2 + 8 in the top row.' : 'Find a group that makes 10.'
}
function rectangle(a,b){
  const left=Math.min(col(a),col(b)), right=Math.max(col(a),col(b))
  const top=Math.min(row(a),row(b)), bottom=Math.max(row(a),row(b))
  const indices=[]
  for(let y=top;y<=bottom;y++) for(let x=left;x<=right;x++) indices.push(y*cols+x)
  return {indices, left, right, top, bottom, sum:indices.reduce((s,i)=>s+values[i],0)}
}
function preview(a,b){
  const box=rectangle(a,b)
  cells.forEach((cell,i)=>cell.classList.toggle('picked',box.indices.includes(i)))
  frame.hidden=false
  frame.style.gridArea=[box.top+1,box.left+1,box.bottom+2,box.right+2].join(' / ')
  frame.classList.toggle('valid',box.sum===10)
  score.textContent='Total: '+box.sum+' / 10'
}
function resolve(a,b){
  const {indices,sum}=rectangle(a,b)
  resetSelection()
  if(sum!==10){
    score.textContent='That’s '+sum+'. Try another pair!'
    return
  }
  for(const i of indices){
    values[i]=0
    cells[i].disabled=true
  }
  const left=values.filter(Boolean).length
  score.textContent=left?'Perfect ten! '+left+' stars left.':'✦ You cleared every star! ✦'
  if(!left){
    hint.disabled=true
    again.textContent='Play again ↻'
    again.focus({preventScroll:true})
  }
}
function tap(i){
  if(!values.some(Boolean))return
  if(anchor!==null) return resolve(anchor,i)
  anchor=i
  preview(i,i)
  score.textContent=values[i]+' + ? = 10'
}
// Use the full cell, including the space outside the star, as a drag target.
function at(e){
  const r=board.getBoundingClientRect()
  const x=Math.max(0,Math.min(3,Math.floor((e.clientX-r.left)*cols/r.width)))
  const y=Math.max(0,Math.min(2,Math.floor((e.clientY-r.top)*3/r.height)))
  return y*cols+x
}
board.onpointerdown=e=>{
  if(drag || e.button!==0 || !values.some(Boolean))return
  board.setPointerCapture(e.pointerId)
  const start=at(e)
  drag={id:e.pointerId,start}
  preview(anchor??start,start)
}
board.onpointermove=e=>{
  if(drag?.id===e.pointerId)preview(drag.start,at(e))
}
board.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  const start=drag.start, end=at(e)
  drag=null
  if(start===end)tap(end)
  else resolve(start,end)
}
board.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId) {
    resetSelection()
    score.textContent='Draw a box to make ten.'
  }
}
hint.onclick=()=>{
  resetSelection()
  // Prefer tight boxes and allow cleared corners.
  let best=null
  for(let a=0;a<values.length;a++){
    for(let b=a+1;b<values.length;b++){
      if(col(a)>col(b)) continue
      const box=rectangle(a,b)
      if(box.sum===10 && (!best || box.indices.length<best.size)){
        best={a,b,size:box.indices.length}
      }
    }
  }
  if(best){
    preview(best.a,best.b)
    score.textContent="Draw the highlighted box."
  }
}
again.onclick=newPuzzle
newPuzzle()

// Only show the fixed US store URL once Apple returns this app publicly.
async function checkListing() {
  for (const path of ['lookup?id=6836233886','us/lookup?id=6836233886']) {
    try {
      const response = await fetch('https://itunes.apple.com/' + path, {
        signal:AbortSignal.timeout(8000)
      })
      if (!response.ok) continue
      const data = await response.json()
      if (data.results.some(app => app.trackId === 6836233886 && app.kind === 'software')) {
        document.querySelector('#coming-soon').hidden = true
        document.querySelector('#store').hidden = false
      }
      return
    } catch { /* Keep the demo available even if Apple is unreachable. */ }
  }
}
checkListing()


