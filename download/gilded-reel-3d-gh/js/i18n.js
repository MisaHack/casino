/* ------------------------------------------------------------------
   Localization — English / Serbian.
   ------------------------------------------------------------------ */
export const LOCALES = {
  en: {
    pageTitle: 'The Gilded Reel — 3D Slot Machine Demo',
    title: 'The Gilded Reel',
    tagline: 'Miša Lihvarček · Casino',
    chips: 'CHIPS', bet: 'BET', spin: 'SPIN', collect: 'Collect', gamble2: 'Gamble ×2',
    red: 'RED', black: 'BLACK', reloadChips: 'Reload Chips',
    muteSound: 'Mute sound', unmuteSound: 'Unmute sound', volumeLabel: 'VOL',
    volumeAria: 'Sound volume', soundControls: 'Sound controls', dismissChip: 'Dismiss Chip',
    hideChip: 'Hide Chip', showChip: 'Bring Chip back', pullLever: 'Pull lever to spin',
    anyTwoCherries: 'Any two 🍒 pays ×1 · Any two 7 (no wild) pays ×5 · WILD substitutes for everything but SCATTER.',
    mathLine: 'Designed to mirror real reel-slot math: ~94.5% theoretical return, jackpot odds ≈ 1 in 1,638 spins.',
    demoLine: 'This is a demo. No real currency is used, wagered, or won — chips are for entertainment and reset any time.',
    freeSpins: 'FREE SPINS', left: 'LEFT', win: 'WIN', bonus: 'BONUS', megaBonus: 'MEGA BONUS', retrigger: 'RETRIGGER',
    chipsWord: 'CHIPS', jackpot: 'JACKPOT', collectWord: 'Collect',
    collectPrompt: (n) => `Collect ${n} chips, or gamble double or nothing?`,
    collectBtn: (n) => `Collect ${n}`,
    gamblePrompt: (n) => `Pick a colour — guess right to double ${n} to ${n * 2}`,
    doubledPrompt: (n) => `Doubled! ${n} chips — collect, or push your luck again?`,
    gambleGone: 'No luck — those chips are gone.',
    freeSpinsTotal: (n) => `FREE SPINS TOTAL · +${n} CHIPS`,
    retriggerBanner: (n) => `★ RETRIGGER · +${n} SPINS ★`,
    bonusBanner: (n) => `★ BONUS · ${n} FREE SPINS ★`,
    megaBonusBanner: (n, m) => `★★ MEGA BONUS · ${n} FREE SPINS ×${m} ★★`,
    jackpotBanner: (n) => `★ JACKPOT · +${n} CHIPS ★`,
    winBanner: (n) => `+${n} CHIPS`,
    freeBadge: (n, m) => `FREE SPINS · ${n} LEFT${m > 1 ? ` · ×${m} WIN` : ''}`,
    pay: '×', scatter: 'SCATTER', wild: 'WILD'
  },
  sr: {
    pageTitle: 'The Gilded Reel — 3D Slot Igra',
    title: 'The Gilded Reel',
    tagline: 'Miša Lihvarček · Kazino',
    chips: 'ŽETONI', bet: 'ULOG', spin: 'ZAVRTI', collect: 'Uzmi', gamble2: 'Duplo ili ništa ×2',
    red: 'CRVENO', black: 'CRNO', reloadChips: 'Dopuni žetone',
    muteSound: 'Utišaj zvuk', unmuteSound: 'Uključi zvuk', volumeLabel: 'ZVUK',
    volumeAria: 'Jačina zvuka', soundControls: 'Kontrole zvuka', dismissChip: 'Zatvori Chip',
    hideChip: 'Sakrij Chip', showChip: 'Prikaži Chip', pullLever: 'Povuci ručicu za okretanje',
    anyTwoCherries: 'Dve 🍒 isplaćuju ×1 · Dve 7 (bez WILD-a) isplaćuju ×5 · WILD menja sve osim SCATTER-a.',
    mathLine: 'Dizajnirano po uzoru na matematiku pravih slot aparata: teoretski povrat ~94,5%, džekpot približno 1 na 1.638 okretanja.',
    demoLine: 'Ovo je demo. Ne koriste se, ulažu niti osvajaju pravi novac — žetoni služe samo za zabavu i mogu se resetovati u bilo kom trenutku.',
    freeSpins: 'BESPLATNA OKRETANJA', left: 'PREOSTALO', win: 'DOBITAK', bonus: 'BONUS', megaBonus: 'MEGA BONUS', retrigger: 'DODATNA OKRETANJA',
    chipsWord: 'ŽETONA', jackpot: 'DŽEKPOT', collectWord: 'Uzmi',
    collectPrompt: (n) => `Uzmi ${n} žetona ili probaj duplo ili ništa?`,
    collectBtn: (n) => `Uzmi ${n}`,
    gamblePrompt: (n) => `Izaberi boju — pogodi i udvostruči ${n} na ${n * 2}`,
    doubledPrompt: (n) => `Duplirano! ${n} žetona — uzmi ih ili pokušaj ponovo?`,
    gambleGone: 'Nema sreće — ti žetoni su izgubljeni.',
    freeSpinsTotal: (n) => `UKUPNO BESPLATNIH · +${n} ŽETONA`,
    retriggerBanner: (n) => `★ DODATNO OKRETANJE · +${n} OKRETANJA ★`,
    bonusBanner: (n) => `★ BONUS · ${n} BESPLATNIH OKRETANJA ★`,
    megaBonusBanner: (n, m) => `★★ MEGA BONUS · ${n} BESPLATNIH OKRETANJA ×${m} ★★`,
    jackpotBanner: (n) => `★ DŽEKPOT · +${n} ŽETONA ★`,
    winBanner: (n) => `+${n} ŽETONA`,
    freeBadge: (n, m) => `BESPLATNA OKRETANJA · ${n} PREOSTALO${m > 1 ? ` · ×${m} DOBITAK` : ''}`,
    pay: '×', scatter: 'SCATTER', wild: 'WILD'
  }
};

/* ------------------------------------------------------------------
   Chip — the assistant. Comments on moves and machine state.
   ------------------------------------------------------------------ */
export const CHIP_LINES = {
  greet: [
    "Hi there! I'm Chip — I'll be right here cheering you on.",
    "Chip's the name, chips are the game. Pull that lever whenever you're ready!",
    'Welcome to The Gilded Reel! Let me know if you want a tip.',
    'Back for more? Love the energy. Let\'s spin.',
    'Good to see you! I\'ll try to keep the commentary useful. Mostly.'
  ],
  spinStart: [
    'Here we go!', 'Spinning the reels of destiny...', 'Fingers crossed!',
    'Round and round we go!', 'Let\'s see what fate has in store.', 'Reels away!',
    'This could be the one.', 'Sending it.', 'Let\'s find out.', 'And... spin!',
    'Here comes another round.', 'May the odds be mildly in your favor.',
    'Watch closely now.', 'Reels are loose tonight, I can feel it.',
    'No pressure. Okay, maybe a little.', 'Here we go again!', 'Let\'s shake things up.',
    'One more for luck.', 'The suspense is killing me.', 'Give it a whirl.',
    'Let\'s see what the brass has in store.', 'Away it goes!', 'New spin, new chances.',
    'I\'ll be right here watching.'
  ],
  winSmall: [
    'Nice! A little win never hurt anybody.', 'Ka-ching! Chips coming your way.',
    'There we go — steady does it.', 'That\'ll buy you another spin.',
    'A win\'s a win. I\'ll take it.', 'Chips in the tray. Nicely done.',
    'Small but respectable.', 'There\'s some momentum for you.', 'Not bad at all!',
    'A tidy little payout.', 'That\'ll keep the lights on.', 'Every bit helps.',
    'Steady progress — I like it.', 'That one paid for itself.',
    'A modest win, but I\'ll cheer for it anyway.', 'Chips are chips!',
    'Consider that a warm-up win.', 'Look at you, back in the green.'
  ],
  winBig: [
    'Ooh, now we\'re talking!', 'Look at those chips stack up!',
    'That\'s the good stuff right there.', 'Now THAT is a payout.',
    'Somebody\'s having a good night.', 'That\'s a serious haul.',
    'I felt that one in my clasp.',
    'Big win! Don\'t spend it all at once. Actually, this is a slot machine, do what you want.',
    'Now we\'re cooking.', 'That\'s the kind of spin I like to see.',
    'Chips are flying your way!', 'Excellent! That was a big one.',
    'That\'ll put a dent in the house edge.', 'You\'re really getting the hang of this.'
  ],
  jackpot: [
    'JACKPOT?! I did NOT see that coming!', 'Okay, WOW. Save some luck for the rest of us.',
    'That\'s the big one! Incredible!', 'I think I need to sit down.',
    'Triple sevens?! Unbelievable!', 'I\'m literally shaking. Well, bobbing. Same thing.',
    'That\'s the stuff of legend right there.', 'You just made this machine\'s whole night.',
    'I\'ll be telling this story for weeks.', 'The jackpot! I can\'t believe it either!'
  ],
  superWild: [
    'Three WILDs?! That\'s basically illegal.',
    'The reels have chosen you as their champion.', 'I\'ve got chills. Actual chills.',
    'That\'s the rarest thing I\'ve ever seen land.', 'Okay, now I\'m a believer in luck.',
    'The biggest prize on the board. You earned that.',
    'I don\'t even have a good line for this. That\'s how big it is.',
    'Frame this spin. Seriously.'
  ],
  bonus: [
    'Ooh, bonus round! This is exciting.', 'Free spins incoming — my favorite part.',
    'Here comes the good stuff!', 'Scatter symbols! Now we\'re in business.',
    'Bonus time — sit back and enjoy this bit.', 'Free spins, on the house. Well, on the machine.',
    'This is where things get fun.', 'Ooh, a little treat for you.',
    'Nice find! Let\'s see what these spins bring.', 'The scatter came through. Love to see it.',
    'Free spins loading... enjoy the ride.', 'This is my favorite part of the whole game.'
  ],
  megaBonus: [
    'Twelve free spins?! Buckle up.', 'This is the biggest bonus I\'ve seen all day.',
    'A double multiplier too — don\'t waste it!', 'Three scatters! That\'s the good version of this.',
    'Okay, this could get very good, very fast.',
    'Twelve spins AND double pay? Ridiculous. Enjoy it.',
    'This is the bonus round we dream about.',
    'Settle in, this one\'s going to take a minute — happily.'
  ],
  retrigger: [
    'Wait, MORE free spins? Greedy. I love it.', 'The bonus round just leveled up.',
    'It just keeps going!', 'A retrigger! The bonus refuses to end.',
    'This free spins round has legs.', 'Encore! More spins for you.',
    'It\'s still going?! Excellent.', 'The bonus round just got a second wind.'
  ],
  noWin: [
    'So close! ...okay not really, but close-ish.', 'Ah well. The reels give and the reels take.',
    'That one\'s for the house, I\'m afraid.', 'No luck this time — shake it off.',
    'Nothing this round. On to the next.', 'That happens. Try again.',
    'The reels were feeling stingy.', 'Empty-handed, but hey, that\'s the game.',
    'Not every spin can be a winner.', 'That one didn\'t land. No harm done.',
    'The house wins this round.', 'Onward and upward.',
    'A blank. Happens to the best of us.', 'Well, you can\'t win them all.',
    'That\'s gambling for you.', 'Nothing doing this time.', 'Reels say no, for now.',
    'Shake it off, spin again.', 'A quiet round. The next one might be louder.',
    'Nada. But I believe in your next spin.',
    'That one\'s on the house — meaning you didn\'t win it.',
    'No dice this time. Well, no reels, technically.'
  ],
  nearMiss: [
    'Two {symbol}s! So close I could taste it.',
    'Ooh, a pair of {symbol}s — the third reel just wasn\'t feeling it.',
    '{symbol}... {symbol}... aaaand nope. So close!',
    'That\'s a heartbreaker — two {symbol}s and no third.',
    'You practically had it. Two {symbol}s right there.',
    'The reels teased you with those {symbol}s.',
    'So close! Two {symbol}s lined right up.',
    'Ohh, right on the edge — a pair of {symbol}s.',
    'That third reel really let you down there. Two {symbol}s though!',
    'Close one! Two {symbol}s in view.',
    'The suspense of two {symbol}s and then... nothing.',
    'Just one symbol away. Painful, but close!'
  ],
  lowChips: [
    'Getting a little light in the chip tray...', 'Might want to keep an eye on that balance.',
    'Running low! No shame in reloading.', 'Chips are looking thin. Just a heads up.',
    'Balance is dipping. Play it however you like, just flagging it.',
    'You\'re getting into the danger zone, chip-wise.',
    'Careful now, the stack\'s getting short.',
    'Low on chips — the reload button\'s right there whenever.',
    'Not gonna lecture you, but... that\'s a small stack.', 'Running on fumes over here.'
  ],
  reload: [
    'Fresh stack! Let\'s turn it around.', 'Back in business!',
    'A clean slate. Use it wisely — or don\'t, I\'m not your boss.',
    'Reloaded! Round two begins.', 'There we go, back to a proper bankroll.',
    'New chips, new luck. That\'s how it works, right?', 'Topped back up. Let\'s go again.',
    'A fresh 2000. Spend them how you like.', 'Reload complete. I believe in this run.',
    'Here we go again — clean slate, fresh energy.'
  ],
  betMax: [
    'Ooh, high roller mode. I like your confidence.', 'Going big! I respect it.',
    'Max bet! Someone\'s feeling bold.', 'Big bet energy. Let\'s see it pay off.',
    'Now we\'re playing for real stakes.', 'That\'s the high roller in you talking.',
    'Big swings, big rewards. Or big losses. It\'s a coin flip, really.',
    'Look at you, betting like you mean it.'
  ],
  betMin: [
    'Playing it safe — smart, honestly.', 'Slow and steady. I approve.',
    'Minimum bet. The sensible choice.', 'Conservative play. Nothing wrong with that.',
    'Small stakes, small stress. I get it.', 'Playing the long game, I see.',
    'Careful and steady wins... well, sometimes.', 'Low and slow. A respectable strategy.'
  ],
  gambleOffered: [
    'Ooh, feeling lucky? The gamble\'s right there if you dare.',
    'Double or nothing... no pressure.', 'The gamble button is calling your name.',
    'Want to push it? That\'s up to you.',
    'A little risk never hurt anybody. Except sometimes it does.',
    'Double up or walk away — your call.',
    'That win could be twice as big. Or zero. Thrilling, right?',
    'The card\'s waiting, if you\'re brave enough.',
    'Feeling bold? There\'s the gamble.',
    'You could double that. Or not. That\'s the fun part.'
  ],
  gambleWin: [
    'YES! Nerves of steel, that one.', 'Doubled up! Beautiful.', 'Called it right! Nicely played.',
    'That\'s how you gamble.', 'Boom! Doubled. Well played.',
    'The card gods smiled on you.', 'You read that perfectly.', 'Doubled and thriving.',
    'That took nerve. Paid off beautifully.', 'Excellent read! Chips doubled.'
  ],
  gambleLose: [
    'Ouch. Well, you knew the risk.', 'That\'s the gamble for you — win some, lose some.',
    'Aw, so close. The card had other plans.', 'That\'s how it goes sometimes.',
    'Bold move, didn\'t pay off this time.', 'The house edge strikes again.',
    'Well, at least it was exciting.', 'That\'s the risk of the gamble. No regrets, right?',
    'Rough break. Onward!', 'That one didn\'t land, but the courage was real.'
  ],
  idle: [
    'Whenever you\'re ready, that lever isn\'t going to pull itself.',
    'Just so you know, I\'m still here. Being helpful. Probably.',
    'Fun fact: this machine\'s built to pay back about 94.5% over time.',
    'Take your time — I\'ve got nowhere to be.',
    'The reels are just sitting there. Kind of awkward, honestly.',
    'No rush. I\'ll just be here, bobbing quietly.',
    'Still with me? The reels miss you.',
    'Fun fact: the first mechanical slot, the Liberty Bell, was built in 1895.',
    'Casino tip: bankroll management matters more than any \'system.\'',
    'I could tell you a fact, or you could just spin. Your call.',
    'The lever\'s right there whenever inspiration strikes.',
    'Taking a break? Totally fair. I\'ll wait.',
    'Fun fact: the term \'one-armed bandit\' comes from the old side lever.',
    'No pressure, but the reels are getting restless. Kidding, they\'re metal.',
    'I\'m patient. Paperclips have to be.',
    'This machine\'s paytable rewards patience and a healthy bankroll.',
    'Still thinking it over? Totally valid.',
    'I\'ll just be over here, looking mildly hopeful.',
    'Whenever you\'re ready — no clock running here.',
    'Fun fact: WILD symbols in slots date back to the 1970s.'
  ],
  poke: [
    'Poke me all you want, I don\'t mind.',
    'I used to help with documents. Now I help you lose chips responsibly.',
    'Between you and me, the horseshoe symbol is underrated.',
    'Some say I\'m inspired by a certain 90s office assistant. I couldn\'t possibly comment.',
    'The first slot machine was invented in 1895, you know.',
    'I\'m a paperclip with googly eyes giving casino advice. Make of that what you will.',
    'Yes, I\'m always watching the reels. It\'s kind of my whole job.',
    'Did you know the Liberty Bell machine only had three reels too? We\'re keeping tradition alive.',
    'I don\'t get tired of being poked. Genuinely. Go ahead.',
    'My favorite symbol is the diamond. Don\'t tell the others.',
    'Real casinos call this a \'PAR sheet\' — the odds behind the paytable. This one\'s public, actually.',
    'I once heard a rumor that paperclips are good luck. I made that up just now.',
    'You can hide me any time with that little × button, if I get annoying.',
    'RTP stands for \'return to player.\' Now you know.',
    'I have no arms, yet I somehow manage to gesture enthusiastically.',
    'Some machines have five reels. We keep it classic here — three\'s plenty.',
    'The gamble feature is a real thing on old-school fruit machines, by the way.',
    'I\'d wish you luck, but honestly the math doesn\'t care either way.',
    'Between spins, I just kind of... float here. It\'s a good life.',
    'You ever notice I never blink? Don\'t think about it too hard.',
    'The word \'jackpot\' actually comes from poker, originally.',
    'I\'m brass-colored to match the cabinet. Attention to detail, you know.',
    'If I had a dollar for every spin... actually, I\'d just want the chips.',
    'Somewhere out there, a real casino floor manager is nodding at this machine\'s odds.'
  ],
  streakWin: [
    'That\'s {n} wins in a row! You\'re on fire.',
    '{n} straight wins — are you cheating? (Kidding. Mostly.)',
    'A streak of {n}! Keep it going.', '{n} in a row. The reels have taken a liking to you.',
    'Whatever you\'re doing, keep doing it — {n} wins straight.',
    '{n} consecutive wins. I\'m genuinely impressed.',
    'You\'re hot right now. {n} in a row!',
    'This is a good problem to have — {n} straight wins.'
  ],
  streakLose: [
    'That\'s {n} without a win... the reels are just testing you.',
    '{n} in a row cold. Painful, but it turns eventually.', '{n} dry spins. Hang in there.',
    'The luck\'s due any spin now — {n} without one.',
    '{n} misses in a row. Rough patch, that\'s all.',
    'Variance is just being dramatic right now. {n} down.',
    '{n} spins without a win. The math still checks out, I promise.',
    'Cold streak of {n}. Every streak ends eventually.'
  ],
  netUp: [
    'You\'re up {amount} chips from where you started — not bad at all!',
    'Sitting {amount} chips ahead of your starting stack. Nice work.',
    'Up {amount} overall. I\'d call that a good session.',
    'You\'re {amount} chips to the good tonight.',
    'Net positive by {amount}! That\'s a win in my book.',
    'You started with 2000 — now you\'re {amount} ahead.'
  ],
  netDown: [
    'Down {amount} chips from your starting stack. It happens.',
    'You\'re {amount} behind for the session. Still time to turn it around.',
    'Net down {amount} right now. The night\'s not over.',
    'You\'ve dipped {amount} below where you started. No judgment here.',
    'Currently {amount} in the hole. Reload\'s always an option.',
    'Down {amount} overall — the reels owe you one.'
  ],
  milestone: [
    'Spin number {n}! Time really flies in here.',
    'That\'s {n} spins and counting. You\'re a regular now.',
    '{n} spins deep. How\'s the luck treating you?',
    'We\'ve hit spin {n} together. Feels like a milestone.',
    '{n} pulls of that lever. Dedication.',
    'Spin {n}! I\'m keeping count, even if you\'re not.',
    '{n} spins in. This machine\'s basically your second home now.',
    'Round {n}! Onward we go.'
  ]
};

export const CHIP_SR = {
  greet: [
    'Zdravo! Ja sam Chip — biću ovde da navijam za tebe.',
    'Chip je moje ime, žetoni su igra. Povuci ručicu kad si spreman!',
    'Dobro došao u The Gilded Reel! Ako želiš, mogu da dam savet.',
    'Opet si tu? Lepo! Hajde da zavrtimo.',
    'Drago mi je da te vidim! Pratiću šta se dešava.'
  ],
  spinStart: ['Idemo!', 'Zavrtanje počinje...', 'Držim palčeve!', 'Krećemo u krug!', 'Da vidimo šta sudbina sprema.', 'Valjci kreću!', 'Ovo bi moglo biti to.', 'Šaljemo!', 'Da proverimo.', 'I... zavrti!', 'Još jedan krug.', 'Neka sreća bude na tvojoj strani.'],
  winSmall: ['Lepo! Mali dobitak je ipak dobitak.', 'Ka-čing! Žetoni stižu.', 'Evo ga — polako i sigurno.', 'To je još jedan okret.', 'Dobitak je dobitak.', 'Žetoni su u fioci.', 'Malo, ali lepo.', 'Nije loše!', 'Uredna mala isplata.', 'Svaki žeton pomaže.'],
  winBig: ['Oho, sad pričamo!', 'Pogledaj kako se žetoni gomilaju!', 'E, ovo je prava isplata.', 'Sada već imamo ozbiljan dobitak!', 'Veliki pogodak!', 'Lepo punjenje kase.', 'Ovo je bio jak okret.', 'Odlično! To je ozbiljna isplata.'],
  jackpot: ['DŽEKPOT?! Ovo nisam očekivao!', 'Vau! Kakva sreća!', 'To je veliki pogodak!', 'Ne mogu da verujem!', 'Tri sedmice?! Neverovatno!', 'Ovo je ogroman dobitak!', 'Džekpot! Kakav trenutak!'],
  superWild: ['Tri WILD-a?! Ovo je neverovatno.', 'Valjci su te izabrali za favorita.', 'Naježih se!', 'Najređa kombinacija koju sam video.', 'Sad stvarno verujem u sreću.', 'Najveća nagrada na tabli!'],
  bonus: ['Oho, bonus runda!', 'Besplatna okretanja stižu!', 'Evo dobrih vesti!', 'SCATTER je pogodio!', 'Vreme je za bonus.', 'Besplatna okretanja su na kuću.', 'Ovo postaje zanimljivo!'],
  megaBonus: ['Dvanaest besplatnih okretanja?! Spremi se.', 'Ovo je najveći bonus danas.', 'I dvostruki množilac!', 'Tri SCATTER-a! Sjajno.', 'Ovo može brzo da postane veoma dobro.'],
  retrigger: ['Čekaj, još besplatnih okretanja?', 'Bonus se upravo pojačao.', 'Samo nastavlja!', 'Dodatna okretanja!', 'Bonus odbija da se završi.', 'Još jedan krug!'],
  noWin: ['Uh, nije ovog puta.', 'Valjci daju i uzimaju.', 'Ovaj krug je za kuću.', 'Nema sreće ovog puta.', 'Nema dobitka.', 'To se dešava.', 'Valjci su danas škrti.', 'Ništa ovog puta.', 'Ne može svaki okret biti dobitan.'],
  nearMiss: ['Dve {symbol}! Skoro!', 'Oho, par {symbol} — treći valjak nije sarađivao.', '{symbol}... {symbol}... i ništa.', 'Dve {symbol}, a treći je pobegao!', 'Bilo je baš blizu.', 'Valjci su te malo zadirkivali.', 'Jedan simbol je falio.'],
  lowChips: ['Žetoni se polako tanje...', 'Baci pogled na stanje.', 'Pri kraju si sa žetonima.', 'Kasa izgleda prilično prazno.', 'Stanje pada.', 'Sada je stek već mali.'],
  reload: ['Nova gomila žetona!', 'Ponovo smo u igri!', 'Čist početak.', 'Dopuna završena!', 'Nova gomila, nova runda.', 'Ponovo krećemo.'],
  betMax: ['Oho, maksimalni ulog!', 'Idemo jako!', 'Maksimalni ulog — hrabro.', 'Veliki ulog, veliki okret.', 'Sad igramo ozbiljno.'],
  betMin: ['Igramo oprezno — sasvim razumno.', 'Polako i sigurno.', 'Minimalni ulog.', 'Konzervativna igra.', 'Mali ulozi, manji stres.'],
  gambleOffered: ['Oho, osećaš sreću? Duplo ili ništa je spremno.', 'Udvostruči ili pokupi dobitak.', 'Karta čeka.', 'Želiš da rizikuješ?', 'Možeš udvostručiti dobitak.'],
  gambleWin: ['DA! Čelični živci!', 'Udvostručeno!', 'Pogodio si!', 'Tako se igra!', 'Bum! Duplo.', 'Karte su bile na tvojoj strani.'],
  gambleLose: ['Uh! Rizik se ovaj put nije isplatio.', 'Takva je igra.', 'Karta je imala druge planove.', 'Ovaj put nije prošlo.', 'Kuća je uzela rundu.'],
  idle: ['Kad god si spreman, ručica je tu.', 'I dalje sam ovde.', 'Valjci čekaju.', 'Nema žurbe — čekam.', 'Još uvek sam ovde.', 'Ručica ne ide sama.'],
  poke: ['Slobodno me klikni.', 'Tu sam da navijam.', 'Konjica je moj favorit.', 'Pratim svaki okret.', 'Volim dijamant.', 'Tri valjka su sasvim dovoljna.', 'Nisam siguran šta bih radio bez tebe.'],
  streakWin: ['{n} dobitaka zaredom! Goriš!', '{n} uzastopnih dobitaka!', 'Niz od {n}!', '{n} zaredom — valjci te vole.', '{n} uzastopnih!'],
  streakLose: ['{n} bez dobitka...', '{n} promašaja zaredom.', 'Već {n} suvih okretanja.', 'Niz od {n} bez dobitka.', '{n} praznih okretanja.'],
  netUp: ['Trenutno si {amount} žetona u plusu!', '{amount} žetona iznad početka.', 'U plusu si {amount}.', 'Imaš {amount} više nego na početku.'],
  netDown: ['Trenutno si {amount} žetona u minusu.', '{amount} žetona ispod početka.', 'Minus {amount} žetona za sada.', 'Pao si {amount} ispod početnog stanja.'],
  milestone: ['Okret broj {n}!', 'Već {n} okretanja!', 'Stigli smo do {n}.', 'Zajedno smo na okretu {n}.', '{n} povlačenja ručice!', 'Okret {n}!']
};

export const SYMBOL_NAMES = {
  cherry: 'cherry', bell: 'bell', bar: 'bar', diamond: 'diamond',
  horseshoe: 'horseshoe', seven: 'seven', star: 'WILD'
};

export const SYMBOL_NAMES_SR = {
  cherry: 'trešnje', bell: 'zvona', bar: 'BAR', diamond: 'dijamanta',
  horseshoe: 'potkovica', seven: 'sedmica', star: 'WILD'
};
