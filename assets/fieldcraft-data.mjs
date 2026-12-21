export const guides = {
  vehicles:'https://help.ea.com/en/articles/battlefield/battlefield-6/vehicles-guide/',
  classes:'https://help.ea.com/en/articles/battlefield/battlefield-6/class-guide/',
  modes:'https://help.ea.com/en/articles/battlefield/battlefield-6/game-modes/'
}

// IDs persist in favorites, deep links and drill references.
export const tips = [
  {
    id:'capture', title:'Read the flag before chasing a marker', role:'All', topic:'Objectives', level:'Beginner',
    source:'modes', mechanic:'Conquest rewards capturing and holding objectives to drain enemy tickets.',
    advice:'Compare flag ownership with the direction of friendly icons. A nearby capture may need your avatar more than a distant fight.',
    example:'On Cairo, your squad enters the flag circle. Join the capture and check for a change in ownership.',
    mistake:'Following a departing opponent before checking the flag.', related:'sector', drill:0
  },
  {
    id:'revive', title:'Decide whether a revive needs a drag', role:'Support', topic:'Squad play', level:'Intermediate',
    source:'classes', mechanic:'Dragging a teammate during a standard revive takes longer. A defibrillator offers a faster revive.',
    advice:'Check damage indicators and the path to an intact in-game barrier before choosing a revive method.',
    example:'On Empire State, a downed teammate is just outside a doorway. Consider dragging them inside if the revive can continue there.',
    mistake:'Assuming speed alone makes every revive worthwhile.', related:'supply', drill:1
  },
  {
    id:'repair', title:'Coordinate a repair stop', role:'Engineer', topic:'Vehicles', level:'Intermediate',
    source:'classes', mechanic:'The Engineer repair tool restores friendly vehicles.',
    advice:'Check the vehicle icon and ask the driver to pause somewhere you can reach. Leave a moving vehicle to regroup instead of chasing it.',
    example:'A friendly tank leaves the objective as you deploy. Ping the next regroup point and wait for it to stop.',
    mistake:'Selecting the tool before checking where the driver is going.', related:'spot', drill:2
  },
  {
    id:'spot', title:'Confirm a possible flank', role:'Recon', topic:'Awareness', level:'Beginner',
    source:'classes', mechanic:'Recon can automatically spot visible enemies while aiming down sights, sharing their position with teammates.',
    advice:'Use a fresh icon to check which side of the flag needs attention. Keep the callout short and distinguish a sighting from a guess.',
    example:'Your squad faces north and a contact appears south. Say “South alley, one spotted” after confirming it.',
    mistake:'Repeating an old icon as a current position.', related:'capture', drill:3
  },
  {
    id:'adrenaline', title:'Check health before an Assault push', role:'Assault', topic:'Gadgets', level:'Beginner',
    source:'classes', mechanic:'The Assault adrenaline gadget does not restore health.',
    advice:'Read the health bar before committing to an objective. Decide separately whether the squad is ready to enter.',
    example:'After taking damage near a flag, wait for recovery and recheck squad icons before following a new route.',
    mistake:'Treating adrenaline as a medical gadget.', related:'supply', drill:4
  },
  {
    id:'sector', title:'Reset your plan when the sector changes', role:'All', topic:'Objectives', level:'Advanced',
    source:'modes', mechanic:'Breakthrough progresses through a sequence of sectors with attacking and defending sides.',
    advice:'After a sector update, read the new HUD objective and find your squad again. Decide whether your old view still helps.',
    example:'Your overlook still shows the previous sector. Move with the friendly icons toward the new objective. The linked Conquest drill practices the same reset decision.',
    mistake:'Spending another spawn watching the previous objective.', related:'capture', drill:5
  },
  {
    id:'supply', title:'Put supplies where teammates pause', role:'Support', topic:'Gadgets', level:'Beginner',
    source:'classes', mechanic:'The Support supply bag replenishes nearby infantry equipment and assists health recovery.',
    advice:'Watch for a group that is staying near an objective. Check whether teammates actually use the bag before repeating the placement.',
    example:'Two squad icons pause on a friendly flag. Place supplies nearby before moving to a revive.',
    mistake:'Leaving supplies behind a squad that has already rotated.', related:'revive', drill:1
  },
  {
    id:'rush', title:'Read the M-COM state after a respawn', role:'All', topic:'Objectives', level:'Intermediate',
    source:'modes', mechanic:'In Rush, attackers try to destroy M-COMs and defenders can defuse armed charges.',
    advice:'Check the active terminal before following a squad marker. The interaction your side needs may have changed during deployment.',
    example:'You respawn as a defender and notice the armed indicator. Call the terminal and check whether someone is already defusing. Practice reassessment in the linked flag drill.',
    mistake:'Assuming an elimination by itself clears an armed terminal.', related:'sector', drill:1
  },
  {
    id:'seats', title:'Compare a tank and an IFV before deploying', role:'All', topic:'Vehicles', level:'Intermediate',
    source:'vehicles', mechanic:'Published seat counts conflict. If the deployment screen offers a tank or IFV, check whether you can join the specific vehicle in this match.',
    advice:'Check open seats on the deployment screen. Confirm which HUD indicators your seat actually displays before relying on a radar or spotting cue.',
    example:'Your squad wants to regroup. Ask each player to check for a selectable seat before planning a shared spawn. Use the linked Engineer drill to practice a regroup call.',
    mistake:'Assuming every vehicle has the same passenger capacity or radar display.', related:'repair', drill:2
  },
  {
    id:'air', title:'Identify your helicopter seat', role:'All', topic:'Vehicles', level:'Beginner',
    source:'vehicles', mechanic:'Battlefield 6 distinguishes attack and transport helicopters. The transport helicopter includes a gunner position.',
    advice:'Check your seat icon and the current vehicle bindings before assuming you control the aircraft. Tell the pilot if you intend to leave the seat.',
    example:'You join a transport as a passenger. Check the squad destination on the map. Practice reading a changed objective in the linked ground drill.',
    mistake:'Using infantry keybinds as a guide to aircraft controls.', related:'seats', drill:5
  }
].map(t => ({...t, game:'Battlefield 6', reviewed:t.id==='seats'?'2026-12-21':'2026-12-20', patch:null, status:t.id==='seats'?'EA guide • capacity unverified':'EA guide'}))
