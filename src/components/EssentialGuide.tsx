import React, { useState } from 'react';
import { Armchair, ChevronDown, ChevronUp, ShieldCheck, Wind } from 'lucide-react';

interface GuideCard {
  id: string;
  number: string;
  title: string;
  summary: string;
  icon: typeof Armchair;
  points: { heading: string; detail: string }[];
  reminder: string;
}

const CHAIR_IMAGE = '/src/assets/images/guide_chair_setup_1797092604549.jpg';
const BREATH_IMAGE = '/src/assets/images/guide_dantian_breathing_1797092605233.jpg';

const GUIDE_CARDS: GuideCard[] = [
  {
    id: 'preparar-silla',
    number: '1',
    title: 'Cómo preparar tu silla',
    summary:
      'Una base estable te permite relajar el cuerpo entero y moverte con total tranquilidad.',
    icon: Armchair,
    points: [
      {
        heading: 'Silla firme sin ruedas ni reposabrazos que estorben',
        detail:
          'Utiliza una silla estable de comedor o de madera sólida sobre una superficie antideslizante. Evita sillas giratorias o con ruedas, y asegúrate de que tus brazos puedan abrirse libremente a los lados.',
      },
      {
        heading: 'Pies apoyados planos en el suelo (rodillas a 90 grados)',
        detail:
          'Ambos pies deben descansar firmes y paralelos al ancho de tus caderas. Si tus pies no llegan cómodamente al suelo, coloca un banquito bajo o un cojín firme debajo de las plantas.',
      },
      {
        heading: 'Espalda separada unos centímetros del respaldo',
        detail:
          'Si te resulta cómodo, siéntate en la mitad delantera del asiento dejando un pequeño espacio entre tu espalda y el respaldo para activar suavemente la postura erguida.',
      },
    ],
    reminder:
      'Si necesitas descansar la espalda en cualquier momento, apóyate con calma en el respaldo y continúa respirando.',
  },
  {
    id: 'tres-pilares',
    number: '2',
    title: 'Los 3 pilares del movimiento',
    summary:
      'El secreto del Tai Chi no es la fuerza, sino la unión serena de lentitud, relajación y respiración.',
    icon: Wind,
    points: [
      {
        heading: 'Lentitud continua sin pausas bruscas',
        detail:
          'Imagina que mueves tus manos suavemente a través de agua tibia. Mantén un ritmo fluido y constante de principio a fin, conectando un gesto con el siguiente sin tirones.',
      },
      {
        heading: 'Hombros relajados hacia abajo',
        detail:
          'Deja que tus hombros descansen lejos de las orejas y mantén los codos ligeramente flexionados y ligeros. Evita tensar el cuello o apretar la mandíbula.',
      },
      {
        heading: 'Respiración abdominal nasal',
        detail:
          'Inhala con suavidad por la nariz llevando el aire hacia el abdomen y exhala largo y tranquilo. Nunca contengas la respiración durante los movimientos.',
      },
    ],
    reminder:
      'Un movimiento pequeño, lento y consciente es siempre más beneficioso que uno amplio y apresurado.',
  },
  {
    id: 'regla-oro-seguridad',
    number: '3',
    title: 'Regla de oro de seguridad',
    summary:
      'El Tai Chi está diseñado para cuidar tus articulaciones. Tu comodidad manda siempre.',
    icon: ShieldCheck,
    points: [
      {
        heading: 'Practica siempre dentro del rango cómodo',
        detail:
          'Si un hombro o una articulación tiene rigidez hoy, eleva las manos solo hasta la altura del pecho o haz arcos más pequeños.',
      },
      {
        heading: 'Nunca fuerces hasta sentir dolor o mareo',
        detail:
          'Un estiramiento suave y agradable está bien; el dolor agudo, el pinchazo o el mareo son señales claras para reducir el movimiento o detenerte a descansar.',
      },
      {
        heading: 'Tómate un respiro al finalizar',
        detail:
          'Usa ropa holgada, ten un vaso de agua cerca y espera unos segundos respirando con calma antes de levantarte de la silla al terminar tu sesión.',
      },
    ],
    reminder:
      'Si te recuperas de una cirugía reciente o lesión aguda, consulta antes con tu médico o fisioterapeuta.',
  },
];

export const EssentialGuide: React.FC = () => {
  const [openIds, setOpenIds] = useState<string[]>([
    'preparar-silla',
    'tres-pilares',
    'regla-oro-seguridad',
  ]);
  const [chairImgError, setChairImgError] = useState(false);
  const [breathImgError, setBreathImgError] = useState(false);

  const toggleCard = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section aria-labelledby="guide-main-heading" className="space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="type-meta font-semibold text-[#4D7C6F]">
          Manual práctico ilustrado · Lectura fácil
        </p>
        <h1 id="guide-main-heading" className="type-h1 text-[#1F2937]">
          Guía Esencial de Tai Chi en Silla
        </h1>
        <p className="type-lead text-[#4B5563]">
          Tres fundamentos sencillos para preparar tu espacio, dominar la postura
          y disfrutar de una práctica segura cada día.
        </p>
      </div>

      {/* Reference Photographs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <figure className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] bg-[#EEF4F1] overflow-hidden">
            {!chairImgError ? (
              <img
                src={CHAIR_IMAGE}
                alt="Silla de madera firme sin ruedas ni reposabrazos sobre una alfombra plana en una habitación luminosa"
                referrerPolicy="no-referrer"
                onError={() => setChairImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#EEF4F1]">
                <span className="type-h3 text-[#1F2937]">Silla firme y sin ruedas</span>
              </div>
            )}
          </div>
          <figcaption className="p-5 space-y-1">
            <p className="type-meta font-semibold text-[#1F2937]">
              Espacio y silla adecuados
            </p>
            <p className="type-meta text-[#4B5563]">
              Cuatro patas firmes sobre el suelo y espacio despejado alrededor para mover los brazos.
            </p>
          </figcaption>
        </figure>

        <figure className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[4/3] bg-[#FBF1ED] overflow-hidden">
            {!breathImgError ? (
              <img
                src={BREATH_IMAGE}
                alt="Manos apoyadas suavemente sobre el abdomen inferior practicando respiración abdominal tranquila"
                referrerPolicy="no-referrer"
                onError={() => setBreathImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#FBF1ED]">
                <span className="type-h3 text-[#1F2937]">Respiración abdominal nasal</span>
              </div>
            )}
          </div>
          <figcaption className="p-5 space-y-1">
            <p className="type-meta font-semibold text-[#1F2937]">
              Respiración serena en el abdomen
            </p>
            <p className="type-meta text-[#4B5563]">
              Inhala despacio por la nariz y deja que los hombros desciendan al exhalar.
            </p>
          </figcaption>
        </figure>
      </div>

      {/* Expandable Accordion Cards */}
      <div className="space-y-4">
        {GUIDE_CARDS.map((card) => {
          const isOpen = openIds.includes(card.id);
          const Icon = card.icon;
          return (
            <article
              key={card.id}
              className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleCard(card.id)}
                aria-expanded={isOpen}
                aria-controls={`guide-body-${card.id}`}
                className="w-full min-h-[76px] text-left p-6 sm:p-7 flex items-center justify-between gap-4 hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-12 h-12 rounded-xl bg-[#EEF4F1] border border-[#C6D8D1] text-[#4D7C6F] flex items-center justify-center shrink-0 mt-0.5"
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <h2 className="type-h3 text-[#1F2937]">
                      {card.number}. {card.title}
                    </h2>
                    <p className="type-meta text-[#4B5563]">{card.summary}</p>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="w-11 h-11 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] text-[#1F2937] flex items-center justify-center shrink-0"
                >
                  {isOpen ? (
                    <ChevronUp className="w-6 h-6" />
                  ) : (
                    <ChevronDown className="w-6 h-6" />
                  )}
                </span>
              </button>

              {isOpen && (
                <div
                  id={`guide-body-${card.id}`}
                  className="px-6 sm:px-7 pb-7 pt-5 border-t border-[#E5E0D8] bg-[#FAF8F5] space-y-5"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {card.points.map((pt, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-xl bg-white border border-[#E5E0D8] space-y-2"
                      >
                        <h3 className="type-body font-semibold text-[#1F2937]">
                          {pt.heading}
                        </h3>
                        <p className="type-meta text-[#4B5563] leading-relaxed">
                          {pt.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 sm:p-5 rounded-xl bg-[#FBF1ED] border border-[#EBD5CC]">
                    <p className="type-meta font-semibold text-[#A34E36] mb-1">
                      Recuerda
                    </p>
                    <p className="type-body text-[#1F2937]">{card.reminder}</p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
