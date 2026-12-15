// Engineering fixture only: commands to inspect objects, no factual claims.
export function supportedTestPacket(){
 return {version:1,topic:'Studio handoff capability test',title:'Director handoff test',duration:25,language:'English',claims:[],beats:[
  {duration:8,narration:'Look at the cricket ball.',visualIntent:'Orbit the ball.',claimIds:[],scene:{asset:'ball',animation:'objectReveal',camera:'orbit',heading:'BALL',caption:'Inspect the ball.'},gaps:[]},
  {duration:8,narration:'Now look at the bat.',visualIntent:'Reveal the bat.',claimIds:[],scene:{asset:'bat',animation:'objectReveal',camera:'fixed',heading:'BAT',caption:'Inspect the bat.'},gaps:[]},
  {duration:9,narration:'Finally, look at the wicket.',visualIntent:'Orbit the wicket.',claimIds:[],scene:{asset:'wicket',animation:'objectReveal',camera:'orbit',heading:'WICKET',caption:'Inspect the wicket.'},gaps:[]}
 ]};
}
