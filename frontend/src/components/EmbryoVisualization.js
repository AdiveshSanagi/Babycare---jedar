import React, { useState } from 'react';
import { motion } from 'framer-motion';

const EmbryoVisualization = () => {
  const [selectedMonth, setSelectedMonth] = useState(1);

  const monthsData = [
    {
      month: 1,
      title: 'Month 1: Conception',
      description: 'The journey begins! The fertilized egg implants in the uterine wall. Your baby is now called an embryo.',
      size: 'Smaller than a grain of rice',
      development: 'Cell division begins, forming the foundation of all organs'
    },
    {
      month: 2,
      title: 'Month 2: Taking Shape',
      description: 'Facial features start forming. The heart begins to beat and can be detected on ultrasound.',
      size: 'About the size of a kidney bean',
      development: 'Brain, spinal cord, and heart are developing rapidly'
    },
    {
      month: 3,
      title: 'Month 3: Growing Fast',
      description: 'Your baby can now make a fist and wiggle fingers. Bone tissue starts forming.',
      size: 'About 3 inches long',
      development: 'All major organs and body systems have formed'
    },
    {
      month: 4,
      title: 'Month 4: Active Baby',
      description: 'You might start feeling tiny movements. Your baby can hear sounds and respond to light.',
      size: 'About 5 inches long',
      development: 'Eyebrows and eyelashes appear, skin becomes less transparent'
    },
    {
      month: 5,
      title: 'Month 5: Halfway There',
      description: 'Your baby is more active! You can feel kicks and movements more clearly now.',
      size: 'About 10 inches long',
      development: 'Hair grows on head, protective coating forms on skin'
    },
    {
      month: 6,
      title: 'Month 6: Practice Breathing',
      description: 'Your baby is practicing breathing movements and responds to sounds from outside.',
      size: 'About 12 inches long',
      development: 'Lungs develop, eyes can open and close'
    },
    {
      month: 7,
      title: 'Month 7: Rapid Growth',
      description: 'Your baby can now sense light and dark, and brain development accelerates.',
      size: 'About 14 inches long',
      development: 'Fat stores develop, baby practices sucking and swallowing'
    },
    {
      month: 8,
      title: 'Month 8: Almost Ready',
      description: 'Your baby gains weight rapidly. Most organs are fully developed except the lungs.',
      size: 'About 18 inches long',
      development: 'Bones harden, brain continues rapid development'
    },
    {
      month: 9,
      title: 'Month 9: Ready for Birth',
      description: 'Your baby is ready to meet you! They settle into position for delivery.',
      size: 'About 19-21 inches long',
      development: 'Full term development, ready for life outside the womb'
    }
  ];

  const getPositionForMonth = (month) => {
    const angle = ((month - 1) * 40 - 90) * (Math.PI / 180);
    const radius = 200;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    return { x, y };
  };

  const selectedData = monthsData[selectedMonth - 1];

  return (
    <div className="relative" data-testid="embryo-visualization">
      <div className="flex flex-col lg:flex-row items-center justify-center gap-12">
        {/* Circular Visualization */}
        <div className="relative w-full max-w-[500px] h-[500px] flex items-center justify-center">
          {/* Center Image */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute w-40 h-40 rounded-full overflow-hidden shadow-2xl border-4 border-medical-blue z-10"
          >
            <img
              src="https://images.unsplash.com/photo-1596213281525-7811bbc7c1c3"
              alt="Ultrasound"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Month Nodes */}
          {monthsData.map((data) => {
            const position = getPositionForMonth(data.month);
            const isSelected = selectedMonth === data.month;

            return (
              <motion.button
                key={data.month}
                onClick={() => setSelectedMonth(data.month)}
                className="absolute"
                style={{
                  left: `calc(50% + ${position.x}px)`,
                  top: `calc(50% + ${position.y}px)`,
                  transform: 'translate(-50%, -50%)'
                }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: data.month * 0.1 }}
                whileHover={{ scale: 1.2 }}
                data-testid={`month-${data.month}-button`}
              >
                <motion.div
                  className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg font-outfit transition-all duration-300 ${
                    isSelected
                      ? 'bg-medical-blue text-white shadow-lg scale-125'
                      : 'bg-white text-medical-blue border-2 border-medical-blue/30 hover:border-medical-blue'
                  }`}
                  animate={isSelected ? { boxShadow: '0 0 25px rgba(46, 134, 222, 0.5)' } : {}}
                >
                  {data.month}
                </motion.div>
              </motion.button>
            );
          })}

          {/* Connecting Line to Center */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {monthsData.map((data) => {
              const position = getPositionForMonth(data.month);
              return (
                <motion.line
                  key={data.month}
                  x1="50%"
                  y1="50%"
                  x2={`calc(50% + ${position.x}px)`}
                  y2={`calc(50% + ${position.y}px)`}
                  stroke={selectedMonth === data.month ? '#2E86DE' : '#D1E8FA'}
                  strokeWidth={selectedMonth === data.month ? '3' : '1'}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5, delay: data.month * 0.05 }}
                />
              );
            })}
          </svg>
        </div>

        {/* Information Panel */}
        <motion.div
          key={selectedMonth}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white border border-[#D1E8FA] shadow-lg rounded-2xl p-8 max-w-md"
          data-testid="month-info-panel"
        >
          <div className="inline-block bg-medical-blue/10 text-medical-blue text-xs tracking-[0.2em] uppercase font-bold px-4 py-2 rounded-full mb-4">
            Month {selectedData.month}
          </div>
          <h3 className="text-2xl sm:text-3xl tracking-tight font-semibold text-[#1E293B] mb-4 font-outfit">
            {selectedData.title}
          </h3>
          <p className="text-base leading-relaxed text-[#475569] mb-6 font-manrope">
            {selectedData.description}
          </p>
          
          <div className="space-y-4">
            <div className="bg-medical-lightbg rounded-xl p-4">
              <p className="text-sm font-semibold text-medical-blue mb-1 font-outfit">Size</p>
              <p className="text-base text-[#1E293B] font-manrope">{selectedData.size}</p>
            </div>
            <div className="bg-medical-lightbg rounded-xl p-4">
              <p className="text-sm font-semibold text-medical-blue mb-1 font-outfit">Development</p>
              <p className="text-base text-[#1E293B] font-manrope">{selectedData.development}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default EmbryoVisualization;
