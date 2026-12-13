// English game material. Verse activities use short paraphrases, not a quoted translation.
window.playPacks=(()=>{
const scenes=`🌧️🚢🕊️🌈|Noah and the ark|Genesis 6–9
🐑🪨👑|David and Goliath|1 Samuel 17
🌊🐟🙏|Jonah and the great fish|Jonah 1–2
🌟👶🎁|Visitors from the East|Matthew 2
🍞🐟👥|Feeding the five thousand|John 6
🦁🕳️🙏|Daniel in the lions’ den|Daniel 6
🌊🚶🌊|Crossing the Red Sea|Exodus 14
🍷💧💒|The wedding at Cana|John 2
🌳👀🧍|Zacchaeus climbs a tree|Luke 19
🐑🔍🎉|The lost sheep|Luke 15
⛵🌪️😴🤫|Jesus calms a storm|Mark 4
🧺👶🌊|Baby Moses in a basket|Exodus 2
🪜😴👼|Jacob dreams of a stairway|Genesis 28
🌿🔥👞|The burning bush|Exodus 3
🏙️🎺🧱⬇️|The walls of Jericho fall|Joshua 6
🌾👩🌾|Ruth gathers grain|Ruth 2
🐓3️⃣😢|Peter denies Jesus|Matthew 26
🪙🧹🕯️|The lost coin|Luke 15
🏠🪨🌧️|The house on the rock|Matthew 7
🛣️🩹🫏|The good Samaritan|Luke 10
🌱🪨🐦🌾|The sower|Mark 4
🐪💧🏺|Rebekah at the well|Genesis 24
⛓️🎶🌍🔓|Paul and Silas in prison|Acts 16
🌊🚶🤝|Peter walks on water|Matthew 14
🐦🍞🏞️|Ravens feed Elijah|1 Kings 17
🐄7️⃣🌾😴|Pharaoh’s dreams|Genesis 41
🧱🏗️🗣️🌍|The tower of Babel|Genesis 11
👑📝🛡️|Esther pleads for her people|Esther 8
🫙🛢️🫙🫙|The widow’s oil multiplies|2 Kings 4
🚶🚶🍞👀|The road to Emmaus|Luke 24`.split('\n').map(s=>s.split('|'));
const groups=`Gospels|Matthew|Mark|Luke|John
Rivers|Jordan|Nile|Tigris|Euphrates
Sons of Jacob|Judah|Joseph|Benjamin|Reuben
Prophetic books|Isaiah|Jeremiah|Ezekiel|Amos
Cities|Jericho|Bethlehem|Nazareth|Joppa
Mountains|Sinai|Carmel|Nebo|Ararat
Kings of Israel before the division|Saul|David|Solomon
Women in the book of Ruth|Ruth|Naomi|Orpah
Animals|Dove|Sheep|Lion|Donkey
Letters of Paul|Romans|Galatians|Philippians|Titus
Sons of Noah|Shem|Ham|Japheth
Books of the Pentateuch|Genesis|Exodus|Leviticus|Numbers
Gifts brought by the visitors from the East|Gold|Frankincense|Myrrh
Fruits|Fig|Grape|Pomegranate|Olive
Brothers and sister from Bethany|Mary|Martha|Lazarus`.split('\n').map(s=>s.split('|'));
const clues=`ADAM:First man
EDEN:Garden home of Adam and Eve
ARK:Vessel built by Noah
NOAH:Builder of the ark
EVE:Mother of Cain and Abel
ABEL:Brother of Cain
DAVID:Shepherd who became king
MARY:Mother of Jesus
BREAD:Food made from flour
DOVE:Bird that returned with an olive leaf
JORDAN:River where John baptized
MOSES:Leader of the Exodus
AARON:Brother of Moses
ISRAEL:Name given to Jacob
JACOB:Father of Joseph
ELIJAH:Prophet fed by ravens
SAMUEL:Son of Hannah
DANIEL:Prophet thrown into a lions’ den
ESTHER:Queen who spoke up for her people
JOSEPH:Son of Jacob who interpreted dreams
PETER:Disciple who walked on water
PAUL:Writer of Romans
RUTH:Naomi’s daughter-in-law who stayed with her
JONAH:Prophet sent to Nineveh
SARAH:Mother of Isaac
SOLOMON:King who built the temple
JOSHUA:Successor of Moses
BETHLEHEM:Town where Jesus was born
NAZARETH:Town where Jesus grew up
JERUSALEM:City of Solomon’s temple
EMMAUS:Destination of two disciples in Luke 24
ZACCHAEUS:Tax collector who climbed a tree
GABRIEL:Angel who visited Mary
GIDEON:Judge who asked for a sign with fleece
SAMSON:Judge known for great strength
ABRAHAM:Father of Isaac
JERICHO:City whose walls fell
REBEKAH:Mother of Jacob and Esau
MATTHEW:First Gospel in New Testament order
STEPHEN:Witness stoned in Acts 7`.split('\n').map(pair=>{const [a,clue]=pair.split(':');return {a,clue}});
const levels=fn=>Array.from({length:10},(_,i)=>fn(i));
const verses=`God is love.|1 John 4:8
Pray without stopping.|1 Thessalonians 5:17
The Lord is my shepherd.|Psalm 23:1
Love your neighbor as yourself.|Mark 12:31
Trust the Lord with all your heart.|Proverbs 3:5
Your word lights the path before me.|Psalm 119:105
Do for others what you want them to do for you.|Luke 6:31
Be kind to one another and forgive each other.|Ephesians 4:32
We love because God loved us first.|1 John 4:19
Let everything that breathes give praise to the Lord.|Psalm 150:6`.split('\n').map(v=>{const [line,ref]=v.split('|');return {words:line.split(' '),ref:ref+' · paraphrase'}});
return {verses,
cw:levels(i=>clues.slice(i*3,i*3+5+Math.floor(i*.8))),
rebus:levels(i=>scenes.slice(i*3,i*3+3).map(([s,name,r],j)=>({s,o:[name,scenes[(i*3+j+7)%30][1],scenes[(i*3+j+14)%30][1]],c:0,e:name+'.',r}))),
odd:levels(i=>[0,1,2].map(j=>{
 const k=i*3+j,[group,...members]=groups[k%15];
 const items=[...members,...members].slice(k<15?0:1,k<15?3:4);
 const other=groups[(k+(k<15?1:4))%15][1];
 const odd=(i+j)%4;items.splice(odd,0,other);
 return {items,odd,explain:'The other three belong to this group: '+group+'.'};
})),
charades:levels(i=>Array.from({length:10},(_,j)=>j%2?{w:clues[(i*4+j)%40].a,k:'Bible word'}:{w:scenes[(i*3+j)%30][1],k:'Bible story'}))
};
})();
