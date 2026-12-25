// Each tuple contains a White decision, optional Black response, explanation and two hints.
export const root=[
 ['e4 e5','Play e4. The pawn controls d5 and clears the diagonal from f1 for your bishop.','Which central push helps your bishop?','Look at the pawn in front of your king.'],
 ['Nf3 Nc6','Black has matched your center. Play Nf3 to attack e5 while clearing a square for castling.','Can you develop with an attack?','The e5 pawn is undefended.']
]
const bishop=reply=>['Bc4 '+reply,'The c6 knight protects e5. Play Bc4 to aim at f7 and control d5 without trading in the center.','Where can you add pressure?','Look along the diagonal leading to f7.']
const italian=[...root,bishop('Bc5')]
export const two=[...root,bishop('Nf6')]
const quiet=[...italian,['d3 Nf6','Black’s bishop points at f2. Play d3 to support e4 and give your c1 bishop a way out.','What will Black’s other knight attack from f6?','Support e4 while freeing your bishop.']]
const castle=reply=>['O-O '+reply,'The knight on f6 attacks e4, but d3 covers it. Castle now with O-O before the center opens.','Is the attack on e4 an emergency?','Your d-pawn covers e4. Prioritize king safety.']
const support=['c3 O-O','Black has reinforced e5 with d6. Play c3 so a pawn can recapture on d4 when you challenge the center.','How will you recapture if the center opens?','Add pawn support to d4.']
const main=[...quiet,castle('d6'),support]
const defend=reply=>['d3 '+reply,'Black attacks e4 before developing the bishop. Play d3 to defend with a pawn and keep c3 available.','Which pawn is under attack?','Protect e4 without putting a knight on c3.']
const space=reply=>['h3'+(reply?' '+reply:''),'Both kings are safe. Play h3 to deny Black a pin from g4 before committing the d-pawn.','What could tie your knight to your queen?','Deny the bishop its pinning square on g4.']
const route=['Nbd2','Your c-pawn occupies c3. Play Nbd2 to reinforce e4 and prepare a route through f1.','Which piece is still on its starting square?','The queenside knight needs a route around c3.']
const force=[...quiet,castle('O-O'),
 ['c3 d5','Black has castled early. Play c3 to support d4, but watch for Black to strike first.','Which pawn break can either side prepare?','Add pawn control to d4.'],
 ['exd5 Nxd5','The pawn on d5 forks your bishop and e4 pawn. Play exd5 to remove the fork without exposing the bishop.','What did the last pawn move attack?','Remove the forking pawn with a pawn.'],
 ['Re1 Re8','The knight on d5 blocks your bishop’s diagonal. Play Re1 to bring pressure against e5 before opening more lines.','Which file has lost your pawn?','Use the half-open e-file.'],
 ['d4','Black’s rook now backs e5. Play d4 to attack the bishop on c5 and the e5 pawn together. Your c3 pawn supports the break.','Which push would attack two targets?','Look for a pawn fork against c5 and e5.']]
const trap=[...root,bishop('Nd4'),
 ['Nxd4 exd4','The knight left c6, inviting you to grab e5. Play Nxd4 first so Black cannot combine a queen attack on g2 with a knight on d4.','What is more urgent than a free-looking pawn?','Remove the advanced knight.'],
 ['O-O d6','Black’s pawn on d4 takes c3 away from your knight. Castle with O-O while the route is clear.','Which side can secure its king first?','The squares between your king and rook are clear.'],
 ['c3','Black’s d6 pawn cannot support d4. Play c3 to challenge the wedge and make room for your pieces.','Which enemy pawn cramps your development?','Attack d4 with a pawn from the flank.']]
export const lines=[]
export function line(id,title,depth,goal,plan,turns,offset=0){
 lines.push({id,title,depth,goal,plan,turns,offset})
}
line('foundation','The Italian foundation','essentials','Develop with tempo and prepare d4.','Both kings are safe. Your c-pawn supports d4, but moving the d3 pawn leaves e4 less protected. Improve your pieces first.',main)
line('quiet','The quiet Italian','essentials','Find a useful route for the queenside knight.','Your knight can head toward the kingside via f1. Check whether Black can chase your bishop before starting the trip.',[...quiet,castle('a6'),
 ['c3 Ba7','Black has made room for the bishop on a7. Play c3 to prepare d4 even if that bishop steps back.','Do you need to chase the bishop?','Arrange a pawn recapture on d4.'],
 ['Re1 d6','From a7 the bishop still eyes f2. Play Re1 to back e4 and free f1 for a knight.','Where could a knight regroup?','Free f1 while supporting e4.'],route])
line('knights','Two Knights Defense','essentials','Defend e4 without blocking your c-pawn.','With the rook behind e4, develop the b1 knight before deciding whether to open the center.',[...two,defend('Be7'),
 ['O-O O-O','The bishop on e7 clears Black’s way to castle. Play O-O so your king is safe if the center opens.','Can your king leave the center?','Your f1 bishop and g1 knight have moved.'],
 ['Re1 d6','Black has castled without aiming a bishop at f2. Play Re1 to add a defender to e4.','What will need support when d3 moves?','Bring your rook behind the e-pawn.'],
 ['c3','Black’s d6 pawn shores up e5. Play c3 to prepare a central exchange on your terms.','How can you challenge the pawn chain?','Arrange to recapture on d4 with a pawn.']])
line('early','An early commitment','essentials','Recognize when to open the center sooner.','Your knights hold the center. Castle before the open files give Black a target on e1.',[...root,bishop('d6'),
 ['d4 exd4','The pawn on d6 shuts in Black’s f8 bishop. Play d4 while Black still needs time to castle.','Who is ahead in development?','Challenge the e5 pawn immediately.'],
 ['Nxd4 Nf6','Black exchanged on d4. Recapture with Nxd4 so your queen stays out of reach of the c6 knight.','Which recapture avoids exposing your queen?','Bring a knight to the center.'],
 ['Nc3','The f6 knight attacks e4. Play Nc3 to defend it and develop your last knight together.','Can you defend and develop at once?','Find the b1 knight’s natural square.']])
line('break','The right moment for d4','essentials','Answer a central fork, then create one.','The center is open. Check the bishop retreat and the defenders of e5 before taking anything.',force)
line('transpose','Same position, new order','full','Recognize the Italian through the Two Knights.','The move order changed, but the pieces reached familiar squares. Bring a rook behind e4 before a central break.',[...two,defend('Bc5'),
 ['O-O d6','Black’s bishop has reached c5 after the knight developed. The position is familiar. Play O-O to move your king off the e-file.','What changed besides the move order?','Your e4 pawn is covered. Secure the king.'],support,space('')])
line('trap','The tempting e-pawn','full','See the threat behind a loose pawn.','Watch the d4 pawn. If it captures on c3, look for a recapture that brings a new piece into play.',trap)
line('route','From opening to middlegame','full','Reposition a knight without losing the center.','Your bishop supports e4 from c2. Reassess Black’s central break before choosing a destination for the f1 knight.',[...main,space('a6'),
 ['Re1 Ba7','Black has prepared a bishop retreat. Play Re1 to protect e4 and clear f1 for the other knight.','Which file could open after d4?','Free f1 and back the e-pawn.'],
 ['Nbd2 Re8',...route.slice(1)],
 ['Bb3 h6','The rook on e8 backs e5. Play Bb3 before a pawn on d5 can attack the bishop with tempo.','Which piece might be hit by a central break?','Keep the same diagonal, one step farther back.'],
 ['Nf1 Be6','Black has taken g5 away. Play Nf1 with the d2 knight to reach g3 while leaving the f3 knight in place.','How can a retreat improve a knight?','Use the square your rook cleared.'],
 ['Bc2','Black offers a trade on b3. Play Bc2 to keep the bishop and back e4 along the c2–d3 diagonal once d3 moves.','Do you want to trade or support the center?','Look behind your d3 pawn.']])
// Test positions start at the last Black move in the prefix, never shown in Learn.
const test=(id,prefix,turns,plan)=>line(id,'Read the position','transfer','Make your own decision.',plan,[...prefix,...turns],prefix.length)
test('pin',[...quiet,castle('d6'),['c3 Bg4']],[
 ['h3 Bh5','The bishop pins your knight to the queen. Play h3 to ask it to commit before moving the center.','Which piece is tied to your queen?','Challenge the pin with a flank pawn.'],
 ['Re1 a6','The bishop kept its pin. Play Re1 so a central exchange will not leave e4 dependent on the d-pawn.','What would moving the d-pawn leave behind?','Back e4 from the first rank.'],
 route
],'Watch the pin on f3. If the center opens, check whether your knight can actually recapture.')
test('flank',[...two,defend('Bc5'),['O-O d6'],['c3 h6']],[
 ['Re1','Black has spent a tempo controlling g5. Play Re1 to prepare d4 without leaving e4 loose.','Can you improve the center while Black plays on the flank?','Support e4 with a rook.']
],'Your rook supports e4. Check the pressure on f2 before pushing d4.')
test('bishop',[...main,space('h6'),['Re1 Be6']],[
 ['Bb3','Black challenges your bishop. Play Bb3 to keep its diagonal without opening the f-file for Black by exchanging on e6.','Who benefits from a capture on e6?','Retreat one square on the same diagonal.']
],'Black can still exchange. Consider which pawn could recapture and which file that would open.')
test('guard',[...two,defend('h6')],[
 ['O-O','Black prevents a knight jump to g5. Play O-O while d3 still guards e4.','Is the pawn on e4 safe?','Use the clear kingside.']
],'With your king safe, wait for Black’s bishop to declare its diagonal before deciding on d4.')
export const choices=[
 ['foundation',0,'d4','Valid Alternative','The queen’s pawn claims space too. Here we want to free the f1 bishop with e4.'],
 ['foundation',3,'Nxe5','Mistake','The knight on c6 can simply take your knight on e5.'],
 ['foundation',3,'Ng5','Blunder','With no knight on f6, the black queen can take on g5 along the d8–g5 diagonal.'],
 ['knights',3,'Bxf7+','Blunder','The king can take on f7. You have no second attacker there.'],
 ['trap',3,'Nxe5','Mistake','The queen on g5 attacks both g2 and the exposed knight on e5.'],
 ['route',6,'d4','Inaccuracy','The bishop can retreat to b6. Your pawn has stopped guarding e4 and the knight on f6 attacks it.']
]
test('tempo',[...root,bishop('h6')],[
 ['d4 exd4','Black spent a tempo on h6 instead of developing. Play d4 to open the center while your pieces are ahead.','What did Black leave unfinished?','Challenge e5 before the other knight develops.'],
 ['Nxd4 Nf6','Recapture with Nxd4. The knight on c6 would chase a queen on d4.','Which recapture develops pressure?','Centralize the piece from f3.'],
 ['Nc3','The knight on f6 attacks e4. Play Nc3 to defend it without a pawn move.','How can you meet the new threat with development?','Use your last undeveloped knight.']
],'You gained time in the center. Get your king ready for the open files.')
