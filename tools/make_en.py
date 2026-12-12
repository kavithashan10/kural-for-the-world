"""Write i18n/en.json, the source strings for every interface language (themes, chapters and books included)."""
import json, re
S = {
 'nav.ask': 'Ask Valluvar', 'nav.browse': 'Browse', 'nav.quiz': 'Quiz', 'nav.saved': 'My leaves', 'nav.today': "Today's Kural", 'nav.menu': 'Menu', 'nav.lang': 'Language',
 'sub.about': 'About the Kural', 'sub.how': 'How it works', 'sub.install': 'Install app', 'sub.source': 'Source code',
 'stat.couplets': 'couplets', 'stat.chapters': 'chapters', 'stat.books': 'books',
 'hero.ask.title': 'Ask Valluvar', 'hero.ask.tag': "Bring a real situation or a hard decision. Thiruvalluvar's 2,000-year-old couplets, read in Tamil and understood in your language, answer it.", 'hero.ask.go': 'Describe your situation', 'hero.ask.bubble': "Vanakkam! I'm Kili. Tell me what's on your mind and I'll find the Kural for it.",
 'hero.browse.title': 'The Book', 'hero.browse.tag': 'Three books, 133 chapters, ten couplets each. Pick a book, then a chapter, and read every leaf.', 'hero.browse.go': 'Pick a book below', 'hero.browse.bubble': 'Virtue, wealth and love: which book shall we open first?',
 'hero.quiz.title': 'Quiz Time', 'hero.quiz.tag': 'Read the situation and choose the couplet Valluvar would offer. Learn the Kural one choice at a time.', 'hero.quiz.go': 'Start answering', 'hero.quiz.bubble': "Let's see how well you know Valluvar!",
 'hero.saved.title': 'My Leaves', 'hero.saved.tag': 'The Kurals you kept. They stay in this browser, ready to read and share.', 'hero.saved.go': 'Open a saved leaf', 'hero.saved.bubble': 'Your own little palm-leaf bundle.',
 'hero.kural.title': 'One Leaf', 'hero.kural.tag': 'A single Kural, with its transliteration, translation, meaning and commentary.', 'hero.kural.go': 'Read it below', 'hero.kural.bubble': 'Share this leaf with a friend!',
 'form.label': 'What situation are you facing?', 'form.ph': 'Describe it in your own words, in any language. For example: my colleague took credit for my work, should I complain to my manager or let it go?',
 'form.ask': 'Ask Valluvar', 'form.speak': 'Speak', 'form.stop': 'Stop', 'form.answerIn': 'Answer in', 'form.dilemma': 'Try a real dilemma', 'form.theme': 'Or pick a theme',
 'mode.online': 'AI online', 'mode.offline': 'Offline mode', 'load.text': 'Opening the palm-leaf bundle…', 'load.fail': 'Could not open the Kural data. Please reload the page.',
 'status.thinking': 'Valluvar is turning the leaves…', 'status.offline': 'The AI could not answer just now, so here are the closest Kurals found offline.', 'status.busy': 'Too many questions in a minute. Here are the closest Kurals found offline.',
 'status.recording': 'Recording… speak your situation, then tap Stop (30 seconds max).', 'status.listening': 'Listening to your words…', 'status.voiceErr': 'Voice input is not available right now. Please type your situation.', 'status.noWords': 'Could not hear any words, please try again.',
 'empty.nomatch': 'No leaf matched those words. Try describing the feeling (angry, afraid, jealous) or pick a theme above.',
 'browse.books': 'The three books', 'browse.pick': 'Pick one', 'browse.chaptersOf': 'Chapters of {b}', 'browse.nChapters': '{n} chapters', 'browse.book': 'Book {n}',
 'chapter.label': 'Chapter {n} of 133', 'chapter.kurals': 'Kurals {a}–{b}',
 'quiz.title': 'Which Kural fits?', 'quiz.score': 'Score', 'quiz.situation': 'The situation', 'quiz.right': 'Right!', 'quiz.wrong': 'Not quite.', 'quiz.from': 'Kural {n} comes from the chapter', 'quiz.next': 'Next situation', 'quiz.read': 'Read Kural {n}',
 'saved.title': 'My leaf collection', 'saved.kept': 'Kept in this browser', 'saved.empty': 'No leaves yet. Use Save on any Kural to keep it here.',
 'leaf.label': 'Leaf', 'back': 'Back',
 'rail.ask': 'Ask about my life', 'rail.speak': 'Speak my situation', 'rail.quiz': 'Play the quiz', 'rail.install': 'Install the app',
 'valluvar.title': 'Who was Thiruvalluvar?', 'valluvar.p1': 'Thiruvalluvar is the poet-sage who wrote the Thirukkural, somewhere between about 300 BCE and 500 CE. Almost nothing certain is known of his life; his work is his biography.',
 'valluvar.p2': 'Tamil Nadu honours him on Thiruvalluvar Day each January, and a 133-foot statue of him, one foot for each chapter, stands in the sea at Kanyakumari.', 'valluvar.note': "Portrait: an artist's impression in the traditional style.",
 'about.title': 'What is the Thirukkural?', 'about.p1': 'A Tamil book of ethics written by Thiruvalluvar about 2,000 years ago: 1,330 two-line couplets in 133 chapters, across three books on virtue, wealth and love.',
 'about.p2': 'It speaks to everyday life without naming any religion or nation, which is why it has been translated into more than 40 languages.',
 'how.title': 'How it works', 'how.1': 'You describe a situation, typed or spoken.', 'how.2': 'AI picks the fitting Kural by its number. It never writes or edits a Kural; the text comes from the book.', 'how.3': 'You read it in Tamil with transliteration, translation and meaning, plus a labelled note on how it applies to you.',
 'promo.title': "Today's leaf", 'promo.loading': "Loading today's leaf…",
 'foot.text': 'The Thirukkural by Thiruvalluvar. Text, transliteration and the Tamil commentary of Mu. Varadarasanar from the open tk120404/thirukkural dataset; English verse by G. U. Pope (1886). The notes on how a Kural applies to you are written by AI; voice and translation by Sarvam AI.',
 'badge.1': 'AI never edits the Kural', 'badge.2': 'Works offline', 'badge.3': '11 languages',
 'chip.listen': 'Listen', 'chip.playing': 'Playing', 'chip.loading': 'Loading', 'chip.translate': 'Translate', 'chip.save': 'Save', 'chip.saved': 'Saved', 'chip.copy': 'Copy', 'chip.link': 'Link',
 'spec.say': 'Say it', 'spec.verse': 'In English verse', 'spec.meaning': 'Meaning', 'spec.meaningTa': 'Meaning (Tamil commentary)', 'spec.from': 'From', 'spec.book': 'Book of {b} · chapter {n} of 133',
 'commentary': 'Tamil commentary · Mu. Varadarasanar', 'sig': 'Thiruvalluvar', 'kural': 'Kural',
 'answer.title': "Valluvar's answer", 'answer.for': 'For', 'answer.advise': 'What Valluvar would advise', 'answer.ainote': 'AI note', 'answer.interp': 'Interpretation by {p}, based on the Kural above. The Kural itself is shown exactly as written.',
 'answer.more': 'Two more leaves for a wider view', 'answer.generic': 'Read the meaning against your situation: what would someone who lives by this value do next?', 'answer.needNet': 'A personal interpretation needs an internet connection.',
 'today.sub': 'Kural of the day', 'today.hint': 'Ask about your own situation above for a Kural chosen for you.',
 'safety.title': "You don't have to face this alone.", 'safety.text': 'If you are in danger or thinking of harming yourself, please talk to someone you trust now, or call a helpline. In India: Tele-MANAS 14416 (free, 24 hours) or emergency 112.',
 'toast.copied': 'Copied, ready to share', 'toast.copyBlocked': 'Copy was blocked here', 'toast.install': 'To install: open your browser menu and choose "Add to Home screen" or "Install app".',
 'toast.backup': 'Backup voice: this device has no Tamil voice, so it reads the transliteration', 'toast.noVoice': 'Voice is not available on this device', 'toast.mic': 'Microphone permission was not given', 'toast.lang': 'Language changed',
}
src = open('index.html').read()
themes = re.findall(r"\['([^']+)', \[[\d,]+\], '([^']+)', '[^']*'\]", src)
assert len(themes) == 25, len(themes)
for i, (lbl, sit) in enumerate(themes):
    S[f'th.{i}.l'] = lbl; S[f'th.{i}.s'] = sit
ex = re.search(r"const EXAMPLES = \[(.*?)\];", src, re.S).group(1)
for i, e in enumerate(re.findall(r"'([^']+)'", ex)): S[f'ex.{i}'] = e
d = json.load(open('kurals.json'))
for b in d['books']: S[f'book.{b["n"]}'] = b['en']
for c in d['chapters']: S[f'ch.{c["n"]}'] = c['en'].replace('"', "'")
json.dump(S, open('i18n/en.json', 'w'), ensure_ascii=False, indent=0)
print(len(S), 'strings,', sum(len(v) for v in S.values()), 'chars')
