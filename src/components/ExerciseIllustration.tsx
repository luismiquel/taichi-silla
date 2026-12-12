import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface ExerciseIllustrationProps {
  svgPose: string;
  title: string;
  className?: string;
  animate?: boolean;
  paused?: boolean;
  showPauseToggle?: boolean;
  onTogglePause?: () => void;
}

/**
 * Clean vector seated Chair Tai Chi illustrations with terracotta (#C26D53) directional arrows
 * and a gentle 8-second (4s inhale / 4s exhale) living breathing CSS animation.
 */
export const ExerciseIllustration: React.FC<ExerciseIllustrationProps> = ({
  svgPose,
  title,
  className = 'w-full h-full',
  animate = true,
  paused,
  showPauseToggle = false,
  onTogglePause,
}) => {
  const [internalPaused, setInternalPaused] = useState(false);
  const isPaused = paused !== undefined ? paused : internalPaused;

  const handleToggle = () => {
    if (onTogglePause) {
      onTogglePause();
    } else {
      setInternalPaused((prev) => !prev);
    }
  };
  const chairWood = '#B8A99A';
  const ink = '#1F2937';
  const sageFill = '#DFECE7';
  const sagePrimary = '#4D7C6F';
  const terracotta = '#C26D53';

  const renderChair = () => (
    <g stroke={chairWood} strokeWidth="3.5" strokeLinecap="round" fill="none">
      {/* Sturdy wooden backrest */}
      <rect x="64" y="64" width="72" height="58" rx="9" strokeWidth="3" opacity="0.72" />
      {/* Seat */}
      <line x1="55" y1="138" x2="145" y2="138" strokeWidth="5" />
      {/* Stable legs without wheels */}
      <line x1="64" y1="138" x2="60" y2="180" />
      <line x1="136" y1="138" x2="140" y2="180" />
      {/* Floor reference line */}
      <line x1="34" y1="182" x2="166" y2="182" stroke="#D8D2C7" strokeWidth="2" />
    </g>
  );

  const renderLegs = () => {
    switch (svgPose) {
      case 'heel-raises':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 172" />
            <path d="M 121 134 L 126 148 L 126 172" />
            <path d="M 65 178 L 77 169" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 135 178 L 123 169" strokeWidth="4.5" stroke={sagePrimary} />
            {/* Upward heel-raise arrows */}
            <path d="M 52 176 L 52 158 M 47 164 L 52 158 L 57 164" stroke={terracotta} strokeWidth="2.6" />
            <path d="M 148 176 L 148 158 M 143 164 L 148 158 L 153 164" stroke={terracotta} strokeWidth="2.6" />
          </g>
        );

      case 'toe-lifts':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 121 134 L 126 148 L 126 176" />
            {/* Left foot flat, right toe lifted */}
            <path d="M 64 178 L 78 178" strokeWidth="4.5" />
            <path d="M 124 178 L 138 168" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 148 176 L 148 160 M 143 166 L 148 160 L 153 166" stroke={terracotta} strokeWidth="2.6" />
            <path d="M 52 162 L 52 176 M 47 170 L 52 176 L 57 170" stroke={terracotta} strokeWidth="2.2" strokeDasharray="3 3" />
          </g>
        );

      case 'knee-extension':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right leg extended forward pushing heel */}
            <path d="M 121 134 L 154 152" strokeWidth="4.2" />
            <path d="M 154 152 L 158 142" strokeWidth="4.8" stroke={sagePrimary} />
            <path d="M 162 152 L 176 152 M 170 147 L 176 152 L 170 157" stroke={terracotta} strokeWidth="2.6" />
          </g>
        );

      case 'crane-knee-lift':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right knee gently lifted higher */}
            <path d="M 121 134 L 132 132 L 132 160" strokeWidth="4.2" />
            <path d="M 128 162 L 141 162" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 150 158 L 150 132 M 145 138 L 150 132 L 155 138" stroke={terracotta} strokeWidth="2.6" />
          </g>
        );

      case 'hip-gate':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right knee opening smoothly outward */}
            <path d="M 121 134 L 144 148 L 148 176" strokeWidth="4.2" />
            <path d="M 143 178 L 157 178" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 118 156 L 144 156 M 138 151 L 144 156 L 138 161" stroke={terracotta} strokeWidth="2.6" />
            <path d="M 124 151 L 118 156 L 124 161" stroke={terracotta} strokeWidth="2.3" />
          </g>
        );

      case 'ankle-circles':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right foot slightly lifted drawing a circle */}
            <path d="M 121 134 L 130 146 L 132 165" strokeWidth="4.2" />
            <circle cx="136" cy="167" r="4.5" fill={sagePrimary} stroke="none" />
            <circle cx="136" cy="167" r="13" stroke={terracotta} strokeWidth="2.4" strokeDasharray="4 3" />
            <path d="M 145 156 L 149 163 L 142 162" stroke={terracotta} strokeWidth="2.3" />
          </g>
        );

      case 'cat-step':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right foot stepped gently forward touching toe/heel */}
            <path d="M 121 134 L 136 150 L 148 175" strokeWidth="4.2" />
            <path d="M 148 175 L 160 172" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 122 174 Q 140 164 156 178" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 3" />
            <path d="M 150 179 L 157 178 L 154 172" stroke={terracotta} strokeWidth="2.3" />
          </g>
        );

      case 'deep-rooting':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 121 134 L 126 148 L 126 176" />
            <path d="M 65 178 L 79 178" strokeWidth="5" stroke={sagePrimary} />
            <path d="M 121 178 L 135 178" strokeWidth="5" stroke={sagePrimary} />
            {/* Grounding downward terracotta arrows & subtle earth ripples */}
            <path d="M 52 156 L 52 176 M 47 170 L 52 176 L 57 170" stroke={terracotta} strokeWidth="2.5" />
            <path d="M 148 156 L 148 176 M 143 170 L 148 176 L 153 170" stroke={terracotta} strokeWidth="2.5" />
            <ellipse cx="100" cy="182" rx="46" ry="6" stroke={sagePrimary} strokeWidth="2" opacity="0.55" />
          </g>
        );

      case 'seated-march':
      case 'cloud-march':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right knee actively marching upward */}
            <path d="M 121 134 L 134 134 L 134 162" strokeWidth="4.2" />
            <path d="M 129 164 L 143 164" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 152 162 L 152 134 M 147 140 L 152 134 L 157 140" stroke={terracotta} strokeWidth="2.6" />
            <path d="M 52 152 L 52 174 M 47 168 L 52 174 L 57 168" stroke={terracotta} strokeWidth="2.2" strokeDasharray="3 3" />
          </g>
        );

      case 'front-kick-heel':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Dynamic smooth Tai Chi front heel kick */}
            <path d="M 121 134 L 158 142" strokeWidth="4.4" />
            <path d="M 158 142 L 160 130" strokeWidth="5" stroke={sagePrimary} />
            <path d="M 164 142 L 180 142 M 174 137 L 180 142 L 174 147" stroke={terracotta} strokeWidth="2.8" />
          </g>
        );

      case 'phoenix-side-step':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Right leg stepping out wide to the side */}
            <path d="M 121 134 L 148 148 L 154 176" strokeWidth="4.2" />
            <path d="M 148 178 L 164 178" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 120 166 L 150 166 M 144 161 L 150 166 L 144 171" stroke={terracotta} strokeWidth="2.6" />
          </g>
        );

      case 'heel-tap-march':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            {/* Alternating front heel tap */}
            <path d="M 121 134 L 142 152 L 154 176" strokeWidth="4.2" />
            <path d="M 154 176 L 163 166" strokeWidth="4.8" stroke={sagePrimary} />
            <path d="M 126 176 L 154 176 M 148 171 L 154 176 L 148 181" stroke={terracotta} strokeWidth="2.6" />
          </g>
        );

      case 'dynamic-knee-touch':
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Left knee lifting to meet opposite right hand */}
            <path d="M 79 134 L 68 134 L 68 162" strokeWidth="4.2" />
            <path d="M 59 164 L 73 164" strokeWidth="4.5" stroke={sagePrimary} />
            <path d="M 121 134 L 126 148 L 126 176" />
            <path d="M 121 178 L 135 178" strokeWidth="4.5" />
            <path d="M 50 160 L 50 134 M 45 140 L 50 134 L 55 140" stroke={terracotta} strokeWidth="2.5" />
          </g>
        );

      default:
        return (
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M 79 134 L 74 148 L 74 176" />
            <path d="M 121 134 L 126 148 L 126 176" />
            <path d="M 65 178 L 79 178" strokeWidth="4.5" />
            <path d="M 121 178 L 135 178" strokeWidth="4.5" />
          </g>
        );
    }
  };

  const renderHeadAndTorso = () => (
    <g>
      <circle
        cx="100"
        cy="50"
        r="14"
        fill={sageFill}
        stroke={ink}
        strokeWidth="3.5"
      />
      <path
        d="M 76 80 C 76 70 124 70 124 80 L 120 134 L 80 134 Z"
        fill={sageFill}
        stroke={ink}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </g>
  );

  const renderPose = () => {
    switch (svgPose) {
      case 'dantian':
        return (
          <g>
            {/* Hands gently layered over lower abdomen */}
            <path d="M 76 82 Q 66 108 92 117" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 108 108 117" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="100" cy="117" r="7" fill={sagePrimary} opacity="0.28" />
            <circle cx="100" cy="117" r="16" fill="none" stroke={terracotta} strokeWidth="2.4" strokeDasharray="4 4" />
            <path d="M 78 117 L 67 117 M 72 113 L 67 117 L 72 121" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 122 117 L 133 117 M 128 113 L 133 117 L 128 121" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'awaken-qi':
        return (
          <g>
            {/* Both arms floating gently up and down in front */}
            <path d="M 76 82 L 62 104 L 54 90" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 138 104 L 146 90" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="53" cy="88" r="4.5" fill={sagePrimary} />
            <circle cx="147" cy="88" r="4.5" fill={sagePrimary} />
            <path d="M 40 118 L 40 74 M 35 80 L 40 74 L 45 80" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 160 118 L 160 74 M 155 80 L 160 74 L 165 80" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 40 118 L 45 112 M 40 118 L 35 112" fill="none" stroke={terracotta} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 160 118 L 165 112 M 160 118 L 155 112" fill="none" stroke={terracotta} strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );

      case 'horse-mane':
        return (
          <g>
            {/* Diagonal parting: left arm up & forward, right hand low by hip */}
            <path d="M 76 82 Q 60 72 44 62" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 138 104 148 124" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="42" cy="61" r="5" fill={sagePrimary} />
            <circle cx="149" cy="126" r="5" fill={sagePrimary} />
            <path d="M 86 96 Q 62 82 42 50" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="4 3" />
            <path d="M 40 57 L 42 49 L 49 52" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 114 102 Q 136 114 156 136" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="4 3" />
            <path d="M 149 135 L 156 137 L 155 130" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'cloud-hands':
        return (
          <g>
            {/* Cloud hands flowing side to side */}
            <path d="M 76 82 Q 68 94 94 84" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 138 104 106 112" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path
              d="M 52 94 C 52 74, 92 74, 100 94 C 108 114, 148 114, 148 94 C 148 74, 108 74, 100 94 C 92 114, 52 114, 52 94 Z"
              fill="none"
              stroke={terracotta}
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
            <path d="M 142 84 L 149 90 L 143 96" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 58 104 L 51 98 L 57 92" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case 'part-clouds':
        return (
          <g>
            {/* Arms rising up center and parting wide in two arcs */}
            <path d="M 76 82 Q 52 60 64 38" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 148 60 136 38" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 100 112 L 100 32 M 94 38 L 100 32 L 106 38" fill="none" stroke={sagePrimary} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 80 28 C 36 34, 34 94, 56 122" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="4 4" />
            <path d="M 50 119 L 56 123 L 58 116" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 120 28 C 164 34, 166 94, 144 122" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="4 4" />
            <path d="M 150 119 L 144 123 L 142 116" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'push-mountain':
        return (
          <g>
            {/* Both palms pushing gently forward */}
            <path d="M 76 82 L 62 98 L 54 88" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 138 98 L 146 88" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="54" y1="80" x2="54" y2="95" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <line x1="146" y1="80" x2="146" y2="95" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <path d="M 44 88 L 30 88 M 36 83 L 30 88 L 36 93" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 156 88 L 170 88 M 164 83 L 170 88 L 164 93" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'open-fan':
        return (
          <g>
            {/* Arms opening wide like a fan */}
            <path d="M 76 82 Q 56 94 42 84" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 144 94 158 84" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="40" cy="83" r="5" fill={sagePrimary} />
            <circle cx="160" cy="83" r="5" fill={sagePrimary} />
            <path d="M 86 98 L 48 98 M 54 93 L 48 98 L 54 103" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 114 98 L 152 98 M 146 93 L 152 98 L 146 103" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'hold-moon':
        return (
          <g>
            {/* Arms forming a circle overhead holding the moon */}
            <path d="M 76 82 Q 46 58 76 30" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 154 58 124 30" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="100" cy="40" r="18" fill={sagePrimary} opacity="0.14" stroke={sagePrimary} strokeWidth="2" strokeDasharray="4 3" />
            <path d="M 64 26 Q 100 14 136 26" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 129 21 L 137 26 L 130 30" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 71 21 L 63 26 L 70 30" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'wash-face':
        return (
          <g>
            {/* Palms gliding softly down in front of the face */}
            <path d="M 76 82 Q 66 64 82 54" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 64 118 54" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="83" cy="54" r="4.5" fill={sagePrimary} />
            <circle cx="117" cy="54" r="4.5" fill={sagePrimary} />
            {/* Gentle downward face-washing terracotta arrows */}
            <path d="M 62 42 L 62 76 M 57 70 L 62 76 L 67 70" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 138 42 L 138 76 M 133 70 L 138 76 L 143 70" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case 'heaven-earth':
        return (
          <g>
            {/* Wide sweeping circle gathering from earth up to sky and down center */}
            <path d="M 76 82 Q 46 72 52 46" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 154 72 148 46" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 48 122 C 30 94, 34 44, 74 28" fill="none" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 4" />
            <path d="M 67 26 L 75 28 L 71 34" fill="none" stroke={terracotta} strokeWidth="2.3" strokeLinecap="round" />
            <path d="M 152 122 C 170 94, 166 44, 126 28" fill="none" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 4" />
            <path d="M 133 26 L 125 28 L 129 34" fill="none" stroke={terracotta} strokeWidth="2.3" strokeLinecap="round" />
            <path d="M 100 68 L 100 116 M 95 110 L 100 116 L 105 110" fill="none" stroke={sagePrimary} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case 'calm-lake':
        return (
          <g>
            {/* Palms horizontal smoothing downward over calm water */}
            <path d="M 76 82 Q 66 100 72 110" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 100 128 110" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <line x1="62" y1="110" x2="82" y2="110" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <line x1="118" y1="110" x2="138" y2="110" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            {/* Downward calming terracotta arrows + calm water wave */}
            <path d="M 52 94 L 52 122 M 47 116 L 52 122 L 57 116" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 148 94 L 148 122 M 143 116 L 148 122 L 153 116" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 64 126 Q 82 121 100 126 Q 118 131 136 126" fill="none" stroke={sagePrimary} strokeWidth="2" opacity="0.6" />
          </g>
        );

      case 'look-moon':
        return (
          <g>
            {/* Hands resting calmly on thighs, gentle neck rotation arrows */}
            <path d="M 76 82 Q 66 112 78 132" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 112 122 132" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            {/* Small serene crescent moon cue */}
            <path d="M 148 34 A 8 8 0 1 0 156 44 A 6 6 0 1 1 148 34 Z" fill={sagePrimary} opacity="0.55" />
            {/* Terracotta horizontal gaze/neck turn arc */}
            <path d="M 72 44 Q 100 28 130 44" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 123 38 L 131 44 L 123 48" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 79 38 L 71 44 L 79 48" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case 'black-dragon':
        return (
          <g>
            {/* Relaxed arms with circular terracotta shoulder rotation arrows */}
            <path d="M 76 82 L 66 122" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 134 122" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 52 88 A 14 14 0 1 1 68 72" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 63 68 L 69 72 L 65 77" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 148 88 A 14 14 0 1 0 132 72" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 137 68 L 131 72 L 135 77" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'iron-palm':
        return (
          <g>
            {/* Alternating palm push: right extended forward, left resting near waist */}
            <path d="M 76 82 Q 66 102 82 114" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 146 86 L 156 80" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="156" y1="72" x2="156" y2="88" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <circle cx="84" cy="114" r="4.5" fill={sagePrimary} />
            {/* Terracotta forward push + recoil arrows */}
            <path d="M 164 80 L 176 80 M 170 75 L 176 80 L 170 85" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 60 114 L 46 114 M 52 109 L 46 114 L 52 119" fill="none" stroke={terracotta} strokeWidth="2.4" strokeDasharray="3 3" strokeLinecap="round" />
          </g>
        );

      case 'draw-bow':
        return (
          <g>
            {/* Left arm extended wide like bow, right elbow pulled back */}
            <path d="M 76 82 L 42 82" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 146 76 L 128 94" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="42" y1="74" x2="42" y2="90" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            {/* Bow string tension arrows in terracotta */}
            <path d="M 48 96 L 30 96 M 36 91 L 30 96 L 36 101" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 136 96 L 160 96 M 154 91 L 160 96 L 154 101" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'hold-sky-one':
        return (
          <g>
            {/* Right arm pressing up toward sky, left hand gently pressing down */}
            <path d="M 124 82 Q 134 52 118 28" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <line x1="110" y1="28" x2="128" y2="28" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <path d="M 76 82 Q 66 108 62 126" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <line x1="54" y1="126" x2="70" y2="126" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            {/* Opposite vertical stretch arrows */}
            <path d="M 142 56 L 142 26 M 137 32 L 142 26 L 147 32" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 46 100 L 46 128 M 41 122 L 46 128 L 51 122" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'silk-reeling':
        return (
          <g>
            {/* Elbows tucked gently, forearms spiraling out/in */}
            <path d="M 76 82 L 66 104 L 56 96" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 134 104 L 144 96" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="54" cy="94" r="4.5" fill={sagePrimary} />
            <circle cx="146" cy="94" r="4.5" fill={sagePrimary} />
            {/* Terracotta wrist spiral arcs */}
            <path d="M 44 82 A 14 14 0 1 0 64 104" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 59 101 L 65 104 L 61 109" fill="none" stroke={terracotta} strokeWidth="2.3" strokeLinecap="round" />
            <path d="M 156 82 A 14 14 0 1 1 136 104" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 141 101 L 135 104 L 139 109" fill="none" stroke={terracotta} strokeWidth="2.3" strokeLinecap="round" />
          </g>
        );

      case 'white-crane':
        return (
          <g>
            {/* One wing gracefully curved above head, other pressing down at hip */}
            <path d="M 76 82 Q 54 58 84 30" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 140 106 144 130" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="86" cy="29" r="4.5" fill={sagePrimary} />
            <circle cx="144" cy="132" r="4.5" fill={sagePrimary} />
            <path d="M 46 66 L 46 38 M 41 44 L 46 38 L 51 44" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 156 96 L 156 126 M 151 120 L 156 126 L 161 120" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'repulse-monkey':
        return (
          <g>
            {/* One palm extended softly in front, other curving back & over shoulder */}
            <path d="M 76 82 L 50 92" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 148 70 154 54" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="48" cy="93" r="4.5" fill={sagePrimary} />
            <circle cx="155" cy="52" r="4.5" fill={sagePrimary} />
            {/* Curved repulse-monkey terracotta return path */}
            <path d="M 162 46 Q 144 34 118 54" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="4 3" />
            <path d="M 125 54 L 117 55 L 121 48" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 52 104 L 74 104 M 68 99 L 74 104 L 68 109" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'play-lute':
        return (
          <g>
            {/* Hands aligned in front holding an invisible lute */}
            <path d="M 76 82 Q 70 102 98 98" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 136 96 112 86" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <line x1="112" y1="78" x2="112" y2="94" stroke={sagePrimary} strokeWidth="4.5" strokeLinecap="round" />
            <line x1="98" y1="92" x2="98" y2="106" stroke={sagePrimary} strokeWidth="4.5" strokeLinecap="round" />
            {/* Calm vertical alignment axis & gentle inward focus arrows */}
            <line x1="100" y1="24" x2="100" y2="144" stroke={terracotta} strokeWidth="1.8" strokeDasharray="4 4" opacity="0.7" />
            <path d="M 60 94 L 76 94 M 71 90 L 76 94 L 71 98" fill="none" stroke={terracotta} strokeWidth="2.3" strokeLinecap="round" />
            <path d="M 140 86 L 124 86 M 129 82 L 124 86 L 129 90" fill="none" stroke={terracotta} strokeWidth="2.3" strokeLinecap="round" />
          </g>
        );

      case 'wrist-waves':
        return (
          <g>
            {/* Forearms lifted gently in front with undulating wrist wave */}
            <path d="M 76 82 L 64 102 L 54 94" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 136 102 L 146 94" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {/* Undulating wave curves in terracotta */}
            <path d="M 32 90 Q 42 78 52 90 Q 62 102 72 90" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 128 90 Q 138 78 148 90 Q 158 102 168 90" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="52" cy="90" r="4" fill={sagePrimary} />
            <circle cx="148" cy="90" r="4" fill={sagePrimary} />
          </g>
        );

      case 'hug-tree':
        return (
          <g>
            {/* Wide rounded circle of arms in front of chest */}
            <path d="M 76 82 C 52 84, 54 108, 92 104" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 C 148 84, 146 108, 108 104" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="100" cy="96" rx="28" ry="15" fill={sagePrimary} opacity="0.14" stroke={terracotta} strokeWidth="2.2" strokeDasharray="5 4" />
            {/* Gentle breathing expansion cues */}
            <path d="M 46 96 L 36 96 M 41 92 L 36 96 L 41 100" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 154 96 L 164 96 M 159 92 L 164 96 L 159 100" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'brush-knee-upper':
        return (
          <g>
            {/* Left hand sweeping low past knee, right palm pushing forward */}
            <path d="M 76 82 Q 60 112 72 134" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 146 84 L 154 78" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="154" y1="70" x2="154" y2="86" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <circle cx="72" cy="136" r="4.5" fill={sagePrimary} />
            {/* Terracotta low brush arc + forward push arrow */}
            <path d="M 96 132 Q 74 146 52 132" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 58 130 L 51 132 L 55 138" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 162 78 L 175 78 M 169 73 L 175 78 L 169 83" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'calm-rowing':
        return (
          <g>
            {/* Both arms rowing in forward vertical circles with gentle torso rock */}
            <path d="M 76 82 Q 58 98 62 118" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 142 98 138 118" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="52" cy="105" rx="14" ry="22" fill="none" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 3" />
            <ellipse cx="148" cy="105" rx="14" ry="22" fill="none" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 3" />
            <path d="M 47 86 L 54 83 L 53 90" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 153 86 L 146 83 L 147 90" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'waist-twist':
        return (
          <g>
            {/* Hands on thighs, gentle horizontal waist rotation & gaze back */}
            <path d="M 76 82 Q 66 110 78 132" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 110 122 132" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 54 102 Q 100 120 146 102" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 139 98 L 147 102 L 141 108" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 61 98 L 53 102 L 59 108" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 82 42 Q 102 32 122 44" fill="none" stroke={terracotta} strokeWidth="2.2" strokeDasharray="3 3" />
          </g>
        );

      case 'willow-sway':
        return (
          <g>
            {/* Relaxed hanging arms swaying side to side like a willow */}
            <path d="M 76 82 L 62 122" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 138 118" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 64 36 Q 100 20 136 36" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 129 31 L 137 36 L 130 40" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 71 31 L 63 36 L 70 40" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 48 92 Q 44 108 52 122" fill="none" stroke={sagePrimary} strokeWidth="2" strokeDasharray="3 3" />
            <path d="M 152 92 Q 156 108 148 122" fill="none" stroke={sagePrimary} strokeWidth="2" strokeDasharray="3 3" />
          </g>
        );

      case 'torso-circles':
        return (
          <g>
            {/* Hands guiding firmly on thighs while waist traces a smooth horizontal circle */}
            <path d="M 76 82 Q 66 110 78 134" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 110 122 134" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="100" cy="108" rx="38" ry="14" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="5 4" />
            <path d="M 132 100 L 139 107 L 131 112" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 68 116 L 61 109 L 69 104" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'heel-raises':
      case 'toe-lifts':
      case 'hip-gate':
      case 'ankle-circles':
      case 'cat-step':
      case 'deep-rooting':
        return (
          <g>
            {/* Grounded upright posture with hands resting calmly on thighs */}
            <path d="M 76 82 Q 66 112 78 134" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 112 122 134" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'knee-extension':
      case 'crane-knee-lift':
        return (
          <g>
            {/* Hands holding side edges of seat for steady posture during leg lift */}
            <path d="M 76 82 Q 60 110 62 136" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 140 110 138 136" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="62" cy="136" r="4" fill={sagePrimary} />
            <circle cx="138" cy="136" r="4" fill={sagePrimary} />
          </g>
        );

      case 'seated-march':
        return (
          <g>
            {/* Cross-arm rhythmic swing paired with lifted opposite knee */}
            <path d="M 76 82 L 56 96 L 64 76" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 142 104 L 136 122" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="64" cy="74" r="4.5" fill={sagePrimary} />
            <circle cx="136" cy="124" r="4.5" fill={sagePrimary} />
            <path d="M 46 100 L 46 72 M 41 78 L 46 72 L 51 78" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 152 94 L 152 122 M 147 116 L 152 122 L 157 116" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'waist-palm-strike':
        return (
          <g>
            {/* Rhythmic waist twist + single palm forward strike */}
            <path d="M 76 82 Q 66 102 82 114" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 152 84" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <line x1="154" y1="74" x2="154" y2="92" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            {/* Waist twist arc + forward energy arrow */}
            <path d="M 66 108 Q 100 120 134 108" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 128 104 L 135 108 L 129 113" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 162 84 L 176 84 M 170 79 L 176 84 L 170 89" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'shadow-boxing':
        return (
          <g>
            {/* Slow alternating boxing punch & chambered opposite fist */}
            <path d="M 76 82 L 62 98 L 76 104" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 156 82" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="158" cy="82" r="6" fill={sagePrimary} />
            <circle cx="78" cy="104" r="5.5" fill={sagePrimary} />
            <path d="M 166 82 L 180 82 M 174 77 L 180 82 L 174 87" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 52 104 L 38 104 M 44 99 L 38 104 L 44 109" fill="none" stroke={terracotta} strokeWidth="2.4" strokeDasharray="3 3" strokeLinecap="round" />
          </g>
        );

      case 'vigorous-row':
        return (
          <g>
            {/* Double vigorous pulling back of elbows with scapular squeeze */}
            <path d="M 76 82 L 50 90 L 66 106" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 124 82 L 150 90 L 134 106" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="68" cy="106" r="4.5" fill={sagePrimary} />
            <circle cx="132" cy="106" r="4.5" fill={sagePrimary} />
            {/* Strong horizontal pull-back arrows */}
            <path d="M 32 90 L 54 90 M 48 85 L 54 90 L 48 95" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 168 90 L 146 90 M 152 85 L 146 90 L 152 95" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'windmill-arms':
        return (
          <g>
            {/* Joined hands tracing a giant windmill circle around the torso */}
            <path d="M 76 82 Q 66 56 96 42" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 56 104 42" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="100" cy="42" r="5.5" fill={sagePrimary} />
            {/* Full sweeping windmill trajectory */}
            <circle cx="100" cy="86" r="46" fill="none" stroke={terracotta} strokeWidth="2.6" strokeDasharray="6 4" />
            <path d="M 140 62 L 146 72 L 136 72" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 60 110 L 54 100 L 64 100" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case 'front-kick-heel':
        return (
          <g>
            {/* Steady upright hands gripping sides of seat for powerful front heel kick */}
            <path d="M 76 82 Q 60 110 62 136" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 140 110 138 136" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="62" cy="136" r="4" fill={sagePrimary} />
            <circle cx="138" cy="136" r="4" fill={sagePrimary} />
          </g>
        );

      case 'chest-cross-burst':
        return (
          <g>
            {/* Arms opening explosively wide from chest cross */}
            <path d="M 76 82 L 38 78" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 162 78" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="36" cy="78" r="5" fill={sagePrimary} />
            <circle cx="164" cy="78" r="5" fill={sagePrimary} />
            {/* Cross cue at center + outward burst arrows */}
            <path d="M 92 86 L 108 100 M 108 86 L 92 100" fill="none" stroke={sagePrimary} strokeWidth="2.2" opacity="0.55" strokeLinecap="round" />
            <path d="M 76 96 L 38 96 M 44 91 L 38 96 L 44 101" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M 124 96 L 162 96 M 156 91 L 162 96 L 156 101" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );

      case 'phoenix-side-step':
        return (
          <g>
            {/* Soaring phoenix wings spreading wide in sync with side step */}
            <path d="M 76 82 Q 52 70 36 58" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 148 70 164 58" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="34" cy="57" r="5" fill={sagePrimary} />
            <circle cx="166" cy="57" r="5" fill={sagePrimary} />
            <path d="M 52 94 Q 36 78 36 46" fill="none" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 3" />
            <path d="M 31 52 L 36 45 L 41 52" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 148 94 Q 164 78 164 46" fill="none" stroke={terracotta} strokeWidth="2.5" strokeDasharray="4 3" />
            <path d="M 159 52 L 164 45 L 169 52" fill="none" stroke={terracotta} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'heel-tap-march':
        return (
          <g>
            {/* Opposite left arm swinging forward synced with right heel tap */}
            <path d="M 76 82 L 46 88" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 L 138 104 L 132 120" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="44" cy="88" r="5" fill={sagePrimary} />
            <circle cx="132" cy="122" r="4.5" fill={sagePrimary} />
            <path d="M 42 74 L 28 74 M 34 69 L 28 74 L 34 79" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'dynamic-knee-touch':
        return (
          <g>
            {/* Right hand twisting diagonally across toward lifted left knee */}
            <path d="M 124 82 Q 108 112 72 130" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 76 82 Q 58 84 52 72" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <circle cx="70" cy="131" r="5" fill={sagePrimary} />
            {/* Diagonal cross-body terracotta arrow */}
            <path d="M 128 88 L 78 124 M 86 124 L 77 125 L 81 117" fill="none" stroke={terracotta} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );

      case 'double-sky-push':
        return (
          <g>
            {/* Both palms pushing energetically up toward the sky */}
            <path d="M 76 82 Q 66 54 74 28" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 54 126 28" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <line x1="65" y1="28" x2="83" y2="28" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <line x1="117" y1="28" x2="135" y2="28" stroke={sagePrimary} strokeWidth="5" strokeLinecap="round" />
            <path d="M 54 64 L 54 26 M 49 32 L 54 26 L 59 32" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M 146 64 L 146 26 M 141 32 L 146 26 L 151 32" fill="none" stroke={terracotta} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );

      case 'cloud-march':
        return (
          <g>
            {/* Cloud hands flowing continuously while feet march */}
            <path d="M 76 82 Q 68 94 94 84" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 138 104 106 112" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path
              d="M 52 94 C 52 74, 92 74, 100 94 C 108 114, 148 114, 148 94 C 148 74, 108 74, 100 94 C 92 114, 52 114, 52 94 Z"
              fill="none"
              stroke={terracotta}
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
            <path d="M 142 84 L 149 90 L 143 96" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 58 104 L 51 98 L 57 92" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );

      case 'closing-dantian':
      default:
        return (
          <g>
            {/* Gathering inward toward the Dantian center */}
            <path d="M 76 82 Q 66 96 90 108" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 124 82 Q 134 96 110 108" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            <path d="M 56 106 L 84 114 M 77 109 L 84 114 L 76 117" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 144 106 L 116 114 M 123 109 L 116 114 L 124 117" fill="none" stroke={terracotta} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="100" cy="117" r="14" fill={sagePrimary} opacity="0.2" />
          </g>
        );
    }
  };

  const svgClasses = [
    className,
    animate ? 'taichi-svg-animated' : '',
    animate && isPaused ? 'taichi-svg-paused' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const svgNode = (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Ilustración de postura sentada: ${title}`}
      className={svgClasses}
    >
      <circle cx="100" cy="100" r="88" fill="#F3EFE8" />
      <circle cx="100" cy="100" r="76" fill="#FAF8F5" stroke="#E5E0D8" strokeWidth="1.5" />
      {renderChair()}
      {renderLegs()}
      <g className="taichi-svg-torso">{renderHeadAndTorso()}</g>
      <g className="taichi-svg-pose">{renderPose()}</g>
    </svg>
  );

  if (!showPauseToggle) {
    return svgNode;
  }

  return (
    <div className="w-full flex flex-col items-center gap-2.5">
      {svgNode}
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isPaused}
        className="no-print min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#E5E0D8] bg-[#FAF8F5] hover:bg-[#EEF4F1] text-[#4B5563] hover:text-[#1F2937] text-[13px] font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
      >
        {isPaused ? (
          <>
            <Play className="w-3.5 h-3.5 text-[#4D7C6F]" />
            <span>Reanudar animación</span>
          </>
        ) : (
          <>
            <Pause className="w-3.5 h-3.5 text-[#4D7C6F]" />
            <span>Pausar animación</span>
          </>
        )}
      </button>
    </div>
  );
};
