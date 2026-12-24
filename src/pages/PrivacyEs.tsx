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
      description="HeyGetOnMyLevel no recopila información personal ni tiene cuentas. Las sesiones son temporales y sin datos personales. Lee el compromiso completo."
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
          Última actualización: {new Date().toLocaleDateString("es-US", { month: "long", year: "numeric" })}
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
            <li><strong>Identificador de sesión:</strong> un código al azar que existe solo mientras usas la aplicación</li>
            <li><strong>Nivel de lectura elegido:</strong> el grado que eliges para practicar</li>
            <li><strong>Respuestas de práctica:</strong> tus respuestas durante las sesiones de lectura (no se califican ni se guardan de forma permanente)</li>
          </ul>
        </section>

        <section className="card-elevated mb-6">
          <Title>Lo que no recopilamos</Title>
          <p className="text-muted-foreground mb-4">A propósito, no recopilamos:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>Nombres, correos electrónicos ni datos de contacto</li>
            <li>Edad, fecha de nacimiento ni datos demográficos</li>
            <li>Ubicación ni direcciones IP para rastrearte</li>
            <li>Identificadores ni huella digital del aparato</li>
            <li>Historial de navegación ni actividad en otros sitios</li>
            <li>Ninguna información que pueda identificarte personalmente</li>
          </ul>
          <p className="text-muted-foreground mt-4 font-medium">No vendemos, compartimos ni alquilamos información a terceros.</p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Cuánto tiempo guardamos los datos</Title>
          <p className="text-muted-foreground">
            Los datos de tu sesión son <strong>temporales</strong>: existen solo mientras usas la aplicación.
            Cuando cierras el navegador o sales de la página, tu sesión se borra automáticamente. No guardamos
            registros permanentes de tu práctica de lectura.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Servicios de terceros</Title>
          <p className="text-muted-foreground mb-4">Usamos estos servicios para que la aplicación funcione:</p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li><strong>Creación de contenido con IA:</strong> las lecturas y las preguntas se generan con inteligencia artificial.
              No se envía información personal a estos servicios; solo solicitudes de contenido educativo.</li>
            <li><strong>Envío de comentarios:</strong> si mandas un comentario, se envía por correo electrónico.
              No guardamos los comentarios en ninguna base de datos.</li>
          </ul>
        </section>

        <section className="card-elevated mb-6">
          <Title>Cookies</Title>
          <p className="text-muted-foreground">
            Usamos una sola cookie: una <strong>cookie de preferencia de la barra lateral</strong> que recuerda si
            la ocultaste. Es una cookie estrictamente funcional que no te rastrea ni contiene información personal.
            Las normas de privacidad no piden un aviso de consentimiento para este tipo de cookie.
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
            HeyGetOnMyLevel está abierto a personas de todas las edades, incluidos niños y niñas. Como no
            recopilamos información personal, no hace falta un trato especial de datos para los usuarios más
            jóvenes. Animamos a padres, madres y tutores a supervisar lo que sus hijos hacen en internet y
            recordamos a todas las personas que no compartan información personal en los formularios de
            comentarios.
          </p>
        </section>

        <section className="card-elevated mb-6">
          <Title>Tus derechos</Title>
          <p className="text-muted-foreground mb-4">
            Como no recopilamos información personal, los derechos habituales sobre los datos (acceso, corrección
            y borrado) no se aplican de la forma usual. De todos modos, siempre puedes:
          </p>
          <ul className="list-disc list-inside text-muted-foreground space-y-2">
            <li>Salir de la aplicación en cualquier momento: los datos de tu sesión se borran automáticamente</li>
            <li>Usar la aplicación sin dar información personal</li>
            <li>Escribirnos con preguntas o dudas sobre la privacidad</li>
          </ul>
          <p className="text-muted-foreground mt-4 text-sm">
            <strong>Para todas las jurisdicciones</strong> (UE/RGPD, California/CCPA, Virginia/VCDPA,
            Colorado/CPA, Brasil/LGPD, Canadá/PIPEDA y otras): como no recopilamos datos personales, tus derechos
            sobre los datos se cumplen desde el principio. No vendemos, compartimos ni alquilamos información.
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
