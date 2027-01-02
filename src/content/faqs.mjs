// The questions and answers shown on a page, and marked up as its one FAQPage. Every answer is 40 to
// 60 words (scripts/page-faq.test.mjs) and says only what the app really does.
// An answer that walks through steps in order is { steps, note }: shown as a numbered list with the
// note under it, and marked up as the same words in one string (answerText).

export const answerText = (answer) => (typeof answer === "string" ? answer : [...answer.steps, answer.note].join(" "));

/** The level doors: what the page is for, then its own questions. */
export const DOORS = {
  en: {
    reading: {
      title: "What do people ask about the reading level?",
      listTitle: "What does each grade read about?",
      intro: "You read short passages and answer questions about them. The list shows the skills asked at each grade.",
      faq: [
        ["How does the reading check find a level?", {
          steps: ["It starts two grades below the grade you give and asks three questions about short passages.", "Good answers move it up and missed answers move it down.", "When it settles on a grade, it asks up to six more."],
          note: "One miss is allowed there to confirm the level.",
        }],
        ["Will the reading check read the passage aloud?", "No. Reading aloud during the check would measure listening instead of reading, so the button is not there. For learners under 13, practice questions offer a Read it to me button, which uses the voice on your own device. If your device has no voice, the page says so."],
        ["How do I move up a reading level?", {
          steps: ["Practice three questions at a time at your grade.", "Then try the Level Check for the next grade, which asks up to ten questions.", "Get eight out of every ten right to move up."],
          note: "A missed Level Check never lowers the level you already have.",
        }],
      ],
    },
    writing: {
      title: "What do people ask about the writing level?",
      listTitle: "What does each grade write?",
      intro: "You answer sentence questions, and to move up you also write one short piece. The list shows the skills used at each grade.",
      faq: [
        ["What is the short writing piece?", "It is one task for the grade you are moving up to, such as explaining the steps to make something or giving your view with reasons. The page checks things it can count, like capital letters, end marks and length. You then read your work again and tick a box."],
        ["Is my writing saved or sent anywhere?", "The checks run on your own device and we do not save your writing. It is sent only if you are 13 or older, ask for writing help and press Send. The piece and task then go to our server and to Cloudflare, where a computer model writes the reply. Close or reload the page and your words are gone."],
        ["Does the page grade my ideas?", "No. The checks look for things that can be counted, such as sentences, paragraphs, commas and linking words. They cannot tell whether an argument is convincing or a story is interesting. Ask a teacher, tutor or friend to read your piece for that kind of feedback."],
      ],
    },
    math: {
      title: "What do people ask about the math level?",
      listTitle: "What math does each grade ask?",
      intro: "You get a few questions at a time, with new numbers drawn as you go. The list shows the topics asked at each grade.",
      faq: [
        ["How does the math check find a level?", {
          steps: ["It starts two grades below the grade you give and asks three questions from different topics.", "Good answers move it up and missed answers move it down.", "When it settles on a grade, it asks up to six more."],
          note: "One miss is allowed there to confirm the level.",
        }],
        ["Can the math questions be read aloud?", "For learners under 13, math questions show a Read it to me button. It reads the question and its choices with the voice on your own device, which helps when the words are harder than the arithmetic. If your device has no voice, the page says so."],
        ["How do I move up a math level?", {
          steps: ["Practice five questions at a time at your grade.", "Then try the Level Check for the next grade, which asks up to ten questions.", "Get eight out of every ten right to move up."],
          note: "A missed Level Check never lowers the level you already have.",
        }],
      ],
    },
  },
  es: {
    reading: {
      title: "¿Qué se pregunta sobre el nivel de lectura?",
      listTitle: "¿Qué se lee en cada grado?",
      intro: "Lees textos cortos y respondes preguntas sobre ellos. La lista muestra las destrezas que se preguntan en cada grado.",
      faq: [
        ["¿Cómo encuentra la prueba mi nivel de lectura?", {
          steps: ["Empieza dos grados por debajo del grado que indicas y hace tres preguntas sobre textos cortos.", "Las respuestas correctas la hacen subir y los errores la hacen bajar.", "Cuando se detiene en un grado, hace hasta seis preguntas más."],
          note: "Allí se permite un solo error para confirmar el nivel.",
        }],
        ["¿La prueba lee el texto en voz alta?", "No. Leer en voz alta durante la prueba mediría la comprensión al escuchar y no la lectura, así que el botón no aparece. Para menores de 13 años, las preguntas de práctica ofrecen el botón «Léemelo», que usa la voz de tu propio aparato. Si no tiene voz, la página lo dice."],
        ["¿Cómo subo de nivel en lectura?", {
          steps: ["Practica tres preguntas a la vez en tu grado.", "Luego intenta la prueba de nivel del grado siguiente, que tiene hasta diez preguntas.", "Acierta ocho de cada diez para subir."],
          note: "Si no la pasas, nunca bajas del nivel que ya tienes.",
        }],
      ],
    },
    writing: {
      title: "¿Qué se pregunta sobre el nivel de escritura?",
      listTitle: "¿Qué se escribe en cada grado?",
      intro: "Respondes preguntas sobre oraciones y, para subir, también escribes un texto corto. La lista muestra las destrezas que se usan en cada grado.",
      faq: [
        ["¿Qué es el texto corto?", "Es una tarea del grado al que quieres subir, como explicar los pasos para hacer algo o dar tu opinión con razones. La página revisa lo que se puede contar, como mayúsculas, puntos y extensión. Después vuelves a leer tu trabajo y marcas una casilla."],
        ["¿Se guarda o se envía lo que escribo?", "La revisión se hace en tu aparato y no guardamos lo que escribes. Solo se envía si tienes 13 años o más, pides ayuda con la escritura y pulsas «Enviar». Entonces el texto y la tarea van a nuestro servidor y a Cloudflare, donde un modelo informático escribe la respuesta. Si cierras o recargas la página, tus palabras desaparecen."],
        ["¿La página califica mis ideas?", "No. La revisión busca cosas que se pueden contar, como oraciones, párrafos, comas y palabras de enlace. No puede saber si un argumento convence o si un cuento es interesante. Pide a un maestro, un tutor o un amigo que lea tu texto para eso."],
      ],
    },
    math: {
      title: "¿Qué se pregunta sobre el nivel de matemáticas?",
      listTitle: "¿Qué matemáticas se preguntan en cada grado?",
      intro: "Recibes pocas preguntas a la vez, con números nuevos cada vez. La lista muestra los temas que se preguntan en cada grado.",
      faq: [
        ["¿Cómo encuentra la prueba mi nivel de matemáticas?", {
          steps: ["Empieza dos grados por debajo del grado que indicas y hace tres preguntas de temas distintos.", "Las respuestas correctas la hacen subir y los errores la hacen bajar.", "Cuando se detiene en un grado, hace hasta seis preguntas más."],
          note: "Allí se permite un solo error para confirmar el nivel.",
        }],
        ["¿Se pueden escuchar las preguntas de matemáticas?", "Para menores de 13 años, las preguntas de matemáticas muestran el botón «Léemelo». Lee la pregunta y sus opciones con la voz de tu propio aparato, lo que ayuda cuando las palabras cuestan más que las cuentas. Si tu aparato no tiene voz, la página lo dice."],
        ["¿Cómo subo de nivel en matemáticas?", {
          steps: ["Practica cinco preguntas a la vez en tu grado.", "Luego intenta la prueba de nivel del grado siguiente, que tiene hasta diez preguntas.", "Acierta ocho de cada diez para subir."],
          note: "Si no la pasas, nunca bajas del nivel que ya tienes.",
        }],
      ],
    },
  },
};

export const ABOUT = [
  ["Does HeyGetOnMyLevel cost anything?", "Personal use is free, with no advertising and no sign-up. You do not need a payment card or an email address to practise. Schools, businesses and other institutions that want to use it need a licence, and the terms of service set out what that covers."],
  ["What happens to my answers?", "Levels never saves your answers or writing, only a level you choose to keep. Writing help sends your piece to an AI. The reading practice app keeps a session on our server under a random ID with no name, and tries to delete it when you finish or close the page. Tutor questions go to an AI service."],
  ["Is this a school test or a diagnosis?", "No. It is practice. A level here is a starting point for choosing what to practise, not a school grade or an official score. It does not test for dyslexia or any other condition, and it does not replace a teacher, a tutor or a specialist."],
];

/** One entry for each curriculum band, keyed like the band's address. Each row is [question, answer]. */
export const BANDS = {
  en: {
    "early-elementary": [
      ["What if my child can retell a story but cannot read the words?", "Understanding a story heard aloud and decoding its printed words are different skills. Note a few words your child could not read and share them with the teacher. Ask which letter and sound work matches current lessons. Do not assign a new grade level from one practice session."],
      ["What should grades 1 and 2 practise first?", "Start with Sound It Out, the module on matching letters with sounds and blending short words. Move to Word Power when familiar words come more easily. Story Time and Think About It then ask what happened in a story, why it happened and what the child thinks."],
      ["How long should one session be for a young reader?", "Stop while the child still has attention to give. A few words sounded out well and one short story talked about together is a useful session. The forty hours planned for this band describe the size of the practice material, not a target to finish by a date."],
    ],
    "upper-elementary": [
      ["What if the learner reads smoothly but misses the main idea?", "Pause after each paragraph and ask what it added. Compare the answer with the heading and the details around it. If this stays hard, show the teacher one passage and the learner's answer, so the next activity works on understanding instead of reading speed."],
      ["How do context clues help with a new word?", "Read the whole sentence, then the one after it, and look for a definition, an example or a contrast. Break the word into its prefix, root and suffix. Make a guess, say it in place of the word, and check it in a dictionary if the sentence still sounds wrong."],
      ["What is the difference between a fact and an opinion?", "A fact can be checked against evidence, such as a date, a measurement or a record. An opinion states what someone believes or prefers. Grades 3 to 5 practise telling them apart and then asking what support an author gives, because a well supported opinion still is not a fact."],
    ],
    "middle-school": [
      ["How can I tell an inference from an unsupported guess?", "Ask for the clue in the text and the reasoning that joins it to the conclusion. A good inference can point to both. If the passage gives no clue, call the idea a possibility to check. Practice should make the explanation visible instead of rewarding confidence alone."],
      ["Why learn Greek and Latin roots?", "Many school words in science and history share a small set of parts. Knowing that bio means life and graph means writing lets a reader make a sensible start on biography. Roots give a first guess, not a full definition, so check the sentence around the word."],
      ["How do you spot bias in an article?", {
        steps: ["Look at which facts appear, which are missing and whose voices are quoted.", "Notice words that praise or blame before any evidence is given.", "Read a second source on the same subject."],
        note: "A difference between the sources gives you a question to investigate. Check the evidence each one offers before drawing a conclusion.",
      }],
    ],
    "high-school": [
      ["Does identifying a persuasive technique prove an argument is wrong?", "No. Naming a technique only starts the analysis. Examine whether the evidence supports the conclusion, whether important context is missing and how another source treats the same claim. A fair argument can use emotion or repetition. Explain your reasoning instead of applying a label and stopping there."],
      ["Does this prepare for the SAT or ACT?", "The Academic Language module practises vocabulary at that level, and the other modules practise reading closely and weighing arguments. It is not an official preparation course, it has no timed practice exams and it cannot predict a score. Use the test maker's own practice materials for that."],
      ["What is an unreliable narrator?", "A narrator is unreliable when the story gives reasons to doubt their account. They may be very young, mistaken, hiding something or fooling themselves. Look for gaps between what they say and what other characters do, then explain which details made you doubt them and what may really have happened."],
    ],
    "college-adult": [
      ["Should an adult always choose the most advanced band?", "No. Choose by the task and the support you need. How well you know a subject, its vocabulary and why you are reading all change how hard a passage feels. A library literacy programme or adult educator can help plan practice when working alone is frustrating."],
      ["Can I practise with my own medical or legal papers?", "Keep personal records out of practice. Choose a public text of the same kind instead, such as a published patient leaflet or a sample lease. Practice here builds reading skill and is not advice. For a decision that affects your health, money or legal rights, ask a qualified person."],
      ["How do I read a research summary critically?", "Find who did the work, who paid for it and how many people or cases were studied. Separate what was measured from what the authors suggest it means. Look for the limitations section. Then ask whether the people studied are similar enough to the situation you care about."],
    ],
  },
  es: {
    "early-elementary": [
      ["¿Qué pasa si mi hijo puede contar un cuento pero no leer las palabras?", "Comprender un cuento escuchado y decodificar sus palabras impresas son destrezas distintas. Anota algunas palabras que no pudo leer y compártelas con el maestro. Pregunta qué trabajo de letras y sonidos coincide con las clases actuales. No asignes un nuevo grado a partir de una sola sesión de práctica."],
      ["¿Qué deben practicar primero los grados 1 y 2?", "Empieza con «Pronúncialo», el módulo que une letras con sonidos y mezcla palabras cortas. Pasa a «Poder de palabras» cuando las palabras conocidas salgan con facilidad. Después, «Hora del cuento» y «Piénsalo» preguntan qué pasó en un cuento, por qué pasó y qué piensa el niño."],
      ["¿Cuánto debe durar una sesión para un lector pequeño?", "Termina mientras el niño todavía tenga atención. Pronunciar bien algunas palabras y conversar sobre un cuento corto ya es una sesión útil. Las cuarenta horas previstas para esta banda describen el tamaño del material de práctica, no una meta que haya que cumplir antes de una fecha."],
    ],
    "upper-elementary": [
      ["¿Qué pasa si el estudiante lee con fluidez pero no capta la idea principal?", "Haz una pausa después de cada párrafo y pregunta qué aportó. Compara la respuesta con el encabezado y los detalles que lo rodean. Si sigue siendo difícil, muestra al maestro un texto y la respuesta del estudiante, para que la próxima actividad trabaje la comprensión y no la velocidad."],
      ["¿Cómo ayudan las pistas de contexto con una palabra nueva?", "Lee toda la oración y la siguiente, y busca una definición, un ejemplo o un contraste. Separa la palabra en prefijo, raíz y sufijo. Haz una suposición, ponla en lugar de la palabra y compruébala en un diccionario si la oración todavía suena mal."],
      ["¿En qué se diferencian un hecho y una opinión?", "Un hecho se puede comprobar con evidencia, como una fecha, una medida o un registro. Una opinión dice lo que alguien cree o prefiere. En los grados 3 a 5 se practica distinguirlos y preguntar qué apoyo da el autor, porque una opinión bien apoyada sigue sin ser un hecho."],
    ],
    "middle-school": [
      ["¿Cómo distingo una inferencia de una suposición sin fundamento?", "Pide la pista del texto y el razonamiento que la une con la conclusión. Una buena inferencia puede señalar las dos cosas. Si el texto no da ninguna pista, llama a la idea una posibilidad por comprobar. La práctica debe hacer visible la explicación en lugar de premiar la seguridad."],
      ["¿Para qué aprender raíces griegas y latinas?", "Muchas palabras escolares de ciencias e historia comparten un grupo pequeño de partes. Saber que bio significa vida y grafía significa escritura permite empezar a entender biografía. Las raíces dan una primera idea, no una definición completa, así que revisa también la oración que rodea la palabra."],
      ["¿Cómo se reconoce el sesgo en un artículo?", {
        steps: ["Mira qué datos aparecen, cuáles faltan y a quién se cita.", "Fíjate en las palabras que elogian o culpan antes de dar evidencia.", "Lee otra fuente sobre el mismo tema."],
        note: "Una diferencia entre las fuentes plantea una pregunta que puedes investigar. Revisa la evidencia de cada fuente antes de sacar una conclusión.",
      }],
    ],
    "high-school": [
      ["¿Identificar una técnica persuasiva demuestra que un argumento está mal?", "No. Nombrar la técnica solo comienza el análisis. Examina si la evidencia apoya la conclusión, si falta contexto importante y cómo trata otra fuente la misma afirmación. Un argumento justo puede usar la emoción o la repetición. Explica tu razonamiento en lugar de poner una etiqueta y detenerte."],
      ["¿Sirve para prepararse para el SAT o el ACT?", "El módulo «Lenguaje académico» practica vocabulario de ese nivel, y los demás practican la lectura atenta y la valoración de argumentos. No es un curso oficial de preparación, no tiene exámenes con tiempo y no puede predecir una puntuación. Para eso usa los materiales de quien hace el examen."],
      ["¿Qué es un narrador poco fiable?", "Un narrador es poco fiable cuando el cuento da razones para dudar de su relato. Puede ser muy joven, estar equivocado, ocultar algo o engañarse. Busca diferencias entre lo que dice y lo que hacen otros personajes, y explica qué detalles te hicieron dudar y qué pudo pasar en realidad."],
    ],
    "college-adult": [
      ["¿Un adulto siempre debe elegir la banda más avanzada?", "No. Elige según la tarea y el apoyo que necesites. Cuánto conoces el tema, su vocabulario y para qué lees cambian lo difícil que se siente un texto. Un programa de alfabetización de biblioteca o un educador de adultos puede ayudarte a planificar cuando practicar solo resulta frustrante."],
      ["¿Puedo practicar con mis propios papeles médicos o legales?", "No uses tus datos personales para practicar. Elige un texto público del mismo tipo, como un folleto para pacientes o un contrato de alquiler de muestra. Aquí se practica la lectura y no se da asesoría. Para decisiones sobre tu salud, dinero o derechos, consulta a una persona cualificada."],
      ["¿Cómo leo con sentido crítico el resumen de una investigación?", "Busca quién hizo el trabajo, quién lo pagó y cuántas personas o casos se estudiaron. Separa lo que se midió de lo que los autores sugieren que significa. Busca la sección de limitaciones. Después pregunta si las personas estudiadas se parecen lo suficiente a la situación que te interesa."],
    ],
  },
};
