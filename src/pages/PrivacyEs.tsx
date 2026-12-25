// The privacy page in Spanish. It says what /privacy says, section for section: change them together.
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";

const Title = ({ children }: { children: string }) => <h2 className="text-lg font-semibold text-foreground mb-3">{children}</h2>;

const PrivacyEs = () => (
  <div className="min-h-screen bg-background flex flex-col" lang="es">
    <SEO
      lang="es"
      alternates={{ en: "/privacy", es: "/es/privacidad" }}
      title="Política de privacidad — HeyGetOnMyLevel"
      description="HeyGetOnMyLevel no tiene cuentas y no te pide que le envíes tu nombre ni tu correo. Lee qué se guarda, qué se envía a un servicio de IA y cómo pedir el borrado."
      path="/es/privacidad"
      breadcrumb={[{ name: "Privacidad", path: "/es/privacidad" }]}
    />
    <header className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
      <div className="container max-w-4xl py-4 flex items-center gap-4">
        <Link to="/es" className="p-2 rounded-xl hover:bg-muted transition-colors" aria-label="Volver al inicio">
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </Link>
        <h1 className="text-xl font-display font-bold">Política de privacidad</h1>
      </div>
    </header>

    <main id="main-content" className="container max-w-4xl py-8 px-6 flex-1">
      <div className="prose prose-slate dark:prose-invert max-w-none">
        <p className="text-muted-foreground text-sm mb-8">
          Última actualización: 25 de diciembre de 2026
        </p>

        <section className="card-elevated mb-6">
          <Title>Nuestro compromiso con la privacidad</Title>
          <p className="text-muted-foreground">
            HeyGetOnMyLevel está diseñado con la privacidad como base. Queremos ofrecer una herramienta educativa
            útil sin pedir información personal. Esta política explica los pocos datos que manejamos y cómo
            protegemos tu privacidad.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Lo que recopilamos</Title>
          <p className="text-muted-foreground mb-4">Recopilamos solo lo necesario para que la aplicación funcione:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li><strong>Identificador de sesión:</strong> un código al azar para una sesión de práctica, sin ningún nombre</li>
            <li><strong>Nivel de lectura:</strong> el grado que eliges para practicar, o el que sugiere la prueba de nivel</li>
            <li><strong>Respuestas de práctica:</strong> las respuestas que eliges al practicar la lectura y si fueron correctas</li>
            <li><strong>Preguntas al tutor de IA:</strong> lo que le escribes al tutor se envía a un servicio de IA para responderte, junto con el pasaje y la pregunta en que estás</li>
            <li><strong>Micrófono:</strong> si eliges leer en voz alta en la prueba de nivel, tu navegador convierte tu voz en texto, y algunos navegadores envían el sonido a su propio servicio de voz para hacerlo. Nosotros no recibimos ni guardamos el sonido ni ese texto</li>
            <li><strong>Conteos y límites:</strong> contamos las solicitudes a la IA por país, región y ciudad. Para evitar abusos, también guardamos durante unos días un conteo de las solicitudes de tu dirección de internet (IP)</li>
            <li><strong>Ayuda con textos (solo desde los 13 años, y solo si pulsas Enviar):</strong> el texto corto que escribiste y su tarea van a nuestro servidor con tu grupo de edad, el grado y el idioma, y con tu código si guardaste uno. Nuestro servidor envía el texto y la tarea a Cloudflare, que hace funcionar el modelo de IA. No guardamos ni registramos lo que escribes. Cloudflare dice que no entrena IA con ello y que no lo conserva después de responder, salvo que la ley lo exija. Guardamos conteos, sin ningún texto, para aplicar los límites diarios, y un total diario de lo que ha costado la IA</li>
            <li><strong>Niveles guardados (solo si eliges guardar uno):</strong> un nombre inventado que elige la aplicación, tu grupo de edad (menos de 13, de 13 a 17, o 18 o más), el nivel de cada habilidad con la fecha en que lo alcanzaste, marcas de práctica (textos terminados, pruebas de nivel aprobadas, "toca repasar" y los días de hasta dos pruebas de nivel que salieron mal), las fechas en que se creó y se usó por última vez, y una forma cifrada sin vuelta atrás de tu código de regreso. Ningún nombre real, respuestas ni textos</li>
            <li><strong>Páginas de grupo (solo si un líder crea una):</strong> los nombres inventados y los niveles de los estudiantes del grupo, las fechas en que se creó y se usó por última vez, la fecha en que el líder confirmó que es una persona adulta que lo dirige y, cuando se unen menores de 13 años, la fecha en que confirmó tener el permiso de la madre, el padre o el tutor, o la autorización de la escuela</li>
          </ul>
        </section>

        <section className="card-elevated mb-6">
          <Title>Lo que no recopilamos</Title>
          <p className="text-muted-foreground mb-4">No te pedimos que nos envíes nada de esto:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>Nombres, correos electrónicos ni datos de contacto</li>
            <li>Tu fecha de nacimiento ni datos demográficos. Las páginas de niveles preguntan tu grupo de edad, y solo se guarda si guardas un nivel</li>
            <li>Tu ubicación exacta, ni una dirección IP para rastrearte</li>
            <li>Identificadores ni huella digital del aparato</li>
            <li>Historial de navegación ni actividad en otros sitios</li>
            <li>Ninguna información que pueda identificarte personalmente</li>
          </ul>
          <p className="text-muted-foreground mt-4 font-medium">
            El tutor de IA pregunta cómo quieres que te llame. Ese nombre se guarda en tu navegador y la aplicación no
            nos lo envía. Por favor, no le escribas datos personales al tutor de IA ni en el formulario de comentarios.
            La ayuda con textos con IA no se ofrece a menores de 13 años.
          </p>
          <p className="text-muted-foreground mt-4 font-medium">
            No vendemos ni alquilamos información. Solo la enviamos a otras empresas para que el sitio funcione.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Cuánto tiempo guardamos los datos</Title>
          <p className="text-muted-foreground mb-4">
            La aplicación de práctica de lectura guarda cada sesión en nuestro servidor con un código al azar, sin ningún
            nombre. Cuando empiezas una sesión nueva desde la pantalla de resumen, o cierras la página, la aplicación
            intenta borrarla.
          </p>
          <p className="text-muted-foreground mb-4">
            Si esa solicitud no llega (por ejemplo, si se corta la conexión o el teléfono cierra la página antes de
            enviarla), una limpieza diaria en nuestro servidor la borra más tarde: elimina las sesiones de práctica que
            empezaron hace más de 7 días y a las que no se les ha añadido nada en 7 días.
          </p>
          <p className="text-muted-foreground mb-4">
            Las páginas de niveles no guardan tus respuestas ni tus textos. Un nivel se guarda solo si eliges guardarlo.
            Se queda hasta que presionas «Borrar mi código», hasta que un líder quita a un estudiante que se guardó al
            unirse a su grupo o borra ese grupo, o hasta que pasan 12 meses sin abrirlo ni guardarlo, y entonces se
            borra automáticamente.
          </p>
          <p className="text-muted-foreground mb-4">
            Cuando un líder borra un grupo, también se borran los estudiantes que se guardaron al unirse. Quien ya tenía
            un código antes de unirse lo conserva. Lo borrado puede quedar en las copias de seguridad de nuestro
            proveedor de base de datos hasta que esas copias se reemplacen. Para que nadie adivine códigos, guardamos
            por unos días conteos cortos con tu dirección de internet (IP) y con una forma cifrada del código.
          </p>
          <p className="text-muted-foreground">
            Para preguntar por un borrado, escribe a{" "}
            <a href="mailto:privacy@time-2-read.com" className="text-primary hover:underline">privacy@time-2-read.com</a>.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Servicios de terceros</Title>
          <p className="text-muted-foreground mb-4">Usamos estos servicios para que la aplicación funcione:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li><strong>Contenido y tutor con IA:</strong> las lecturas y las preguntas se crean con inteligencia artificial.
              Cuando le preguntas algo al tutor de IA, tu pregunta se envía a un servicio de IA para responderte, junto con
              el pasaje que estás leyendo. La aplicación no añade tu nombre. Por favor, no le escribas datos personales al
              tutor.</li>
            <li><strong>Ayuda con textos en las páginas de niveles:</strong> un modelo de IA que funciona en Cloudflare lee el texto corto que una persona de 13 años o más decide enviar, primero en busca de señales de peligro y después para dar consejos. Se puede equivocar. Ninguna persona lo lee. No pone nota ni reescribe. Los menores de 13 años no la tienen.</li>
            <li><strong>Envío de comentarios:</strong> si mandas un comentario, se envía por correo electrónico.
              No guardamos los comentarios en ninguna base de datos.</li>
          </ul>
        </section>

        <section className="card-elevated mb-6">
          <Title>Cookies y almacenamiento del navegador</Title>
          <p className="text-muted-foreground mb-4">
            La única cookie en el código de la aplicación es una <strong>cookie de preferencia de la barra lateral</strong>,
            que recuerda si una barra lateral está oculta. No te rastrea. Las normas de privacidad no piden un aviso de
            consentimiento para este tipo de cookie.
          </p>
          <p className="text-muted-foreground mb-4">
            Tu navegador también guarda algunas cosas en su propio almacenamiento:
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>El idioma que elegiste</li>
            <li>El código de tu sesión de lectura actual</li>
            <li>Tu código de regreso y tu nombre inventado de las páginas de niveles, solo si activas «Recordarme en este aparato»</li>
            <li>El nombre que le das al tutor de IA, si le das uno, y una nota de que ya viste su bienvenida</li>
          </ul>
          <p className="text-muted-foreground mt-4">
            La aplicación no nos envía ese nombre. El tutor puede leer sus mensajes en voz alta, con tu nombre, usando la
            voz de tu navegador, y algunas voces del navegador funcionan por internet. Si presionas «Repetir el tutorial»
            en el tutor, o borras los datos de este sitio en tu navegador, el nombre se elimina. En las páginas de niveles,
            «No soy yo. Limpiar este aparato» quita un código recordado; borrar los datos de este sitio también.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Estadísticas del sitio</Title>
          <p className="text-muted-foreground">
            Contamos las visitas a las páginas con <strong>Cloudflare Web Analytics</strong>, que no usa cookies,
            no toma la huella digital de tu aparato y no te rastrea en otros sitios. Solo muestra totales generales, como cuántas
            veces se visitó una página.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Privacidad de menores</Title>
          <p className="text-muted-foreground">
            HeyGetOnMyLevel está abierto a personas de todas las edades, incluidos niños y niñas. No pedimos a nadie que nos envíe un nombre, datos de contacto ni una fecha de nacimiento. Un niño o una niña
            puede guardar un nivel: lo que se guarda está en «Lo que recopilamos», y nada de eso dice quién es. Su madre,
            padre o tutor puede borrarlo con el código («Usar tu código» y luego «Borrar mi código») o escribirnos.
            Antes de que menores de 13 años se unan a un grupo, el líder confirma que tiene el permiso de la familia o
            la autorización de la escuela. Animamos a padres, madres y
            tutores a supervisar lo que sus hijos hacen en internet y pedimos a todas las personas que no escriban datos
            personales al tutor de IA ni en el formulario de comentarios.
            La ayuda con textos con IA no se ofrece a menores de 13 años.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Tus derechos</Title>
          <p className="text-muted-foreground mb-4">
            No te pedimos que nos envíes tu nombre ni tus datos de contacto, y las sesiones no llevan nombre. Aun así, puedes escribirnos
            para preguntar por tus datos o pedir que se borren. Como una sesión no lleva nombre, puede que no podamos saber
            cuál es la tuya. Un nivel guardado se puede borrar con su código. Si el código se pierde, no podemos saber cuál
            es el tuyo, aunque un líder de grupo puede dar un código nuevo a un estudiante de su grupo. Siempre puedes:
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>Cerrar la página cuando quieras: la aplicación intenta entonces borrar tu sesión (mira cuánto tiempo guardamos los datos)</li>
            <li>Usar la aplicación sin darnos tu nombre ni tus datos de contacto</li>
            <li>Escribirnos con preguntas o dudas sobre la privacidad</li>
          </ul>
          <p className="text-muted-foreground mt-4 text-sm">
            <strong>Para todas las jurisdicciones</strong> (UE/RGPD, California/CCPA, Virginia/VCDPA, Colorado/CPA,
            Brasil/LGPD, Canadá/PIPEDA y otras): vivas donde vivas, puedes escribirnos para preguntar qué guardamos,
            corregirlo o borrarlo. No vendemos ni alquilamos información.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Cambios en esta política</Title>
          <p className="text-muted-foreground">
            Si hacemos cambios importantes en la forma de manejar los datos, actualizaremos esta política y la
            fecha de «Última actualización» de arriba. Te animamos a revisarla de vez en cuando.
          </p>
        </section>

        <section className="card-elevated">
          <Title>Contacto</Title>
          <p className="text-muted-foreground">
            Si tienes preguntas sobre esta política o sobre nuestras prácticas, escríbenos a{" "}
            <a href="mailto:privacy@time-2-read.com" className="text-primary hover:underline">privacy@time-2-read.com</a>.
            Por favor, no incluyas información personal en tu mensaje.
          </p>
        </section>
      </div>
    </main>

    <footer className="container max-w-4xl py-4 flex items-center gap-4">
      <Link to="/es" className="text-primary hover:underline">Inicio</Link>
      <Link to="/privacy" className="text-primary hover:underline" lang="en" hrefLang="en">English</Link>
    </footer>
  </div>
);

export default PrivacyEs;
