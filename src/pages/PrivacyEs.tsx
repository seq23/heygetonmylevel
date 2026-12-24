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
      description="HeyGetOnMyLevel no tiene cuentas y no te pide que le envíes tu nombre ni tu correo. Lee qué se guarda, qué se envía a un servicio de IA y cómo pedir que se borre."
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
          Última actualización: 23 de diciembre de 2026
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
          </ul>
        </section>

        <section className="card-elevated mb-6">
          <Title>Lo que no recopilamos</Title>
          <p className="text-muted-foreground mb-4">No te pedimos que nos envíes nada de esto:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>Nombres, correos electrónicos ni datos de contacto</li>
            <li>Edad, fecha de nacimiento ni datos demográficos</li>
            <li>Tu ubicación exacta, ni una dirección IP para rastrearte</li>
            <li>Identificadores ni huella digital del aparato</li>
            <li>Historial de navegación ni actividad en otros sitios</li>
            <li>Ninguna información que pueda identificarte personalmente</li>
          </ul>
          <p className="text-muted-foreground mt-4 font-medium">
            El tutor de IA pregunta cómo quieres que te llame. Ese nombre se guarda en tu navegador y la aplicación no
            nos lo envía. Por favor, no le escribas datos personales al tutor de IA ni en el formulario de comentarios.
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
            enviarla), la sesión puede quedarse en nuestro servidor, todavía sin ningún nombre.
          </p>
          <p className="text-muted-foreground mb-4">
            Las páginas de niveles no guardan tus respuestas.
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
            <li>El nombre que le das al tutor de IA, si le das uno, y una nota de que ya viste su bienvenida</li>
          </ul>
          <p className="text-muted-foreground mt-4">
            La aplicación no nos envía ese nombre. El tutor puede leer sus mensajes en voz alta, con tu nombre, usando la
            voz de tu navegador, y algunas voces del navegador funcionan por internet. Si presionas «Repetir el tutorial»
            en el tutor, o borras los datos de este sitio en tu navegador, el nombre se elimina.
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
            HeyGetOnMyLevel está abierto a personas de todas las edades, incluidos niños y niñas. No pedimos a nadie que
            nos envíe información personal, así que tratamos a todas las personas igual. Animamos a padres, madres y
            tutores a supervisar lo que sus hijos hacen en internet y pedimos a todas las personas que no escriban datos
            personales al tutor de IA ni en el formulario de comentarios.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Tus derechos</Title>
          <p className="text-muted-foreground mb-4">
            No te pedimos que nos envíes tu nombre ni tus datos de contacto, y las sesiones no llevan nombre. Aun así, puedes escribirnos
            para preguntar por tus datos o pedir que se borren. Como una sesión no lleva nombre, puede que no podamos saber
            cuál es la tuya. Siempre puedes:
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
