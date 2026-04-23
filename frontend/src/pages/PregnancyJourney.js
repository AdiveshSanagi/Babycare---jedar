import React, { useState } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { motion } from 'framer-motion';
import { Baby, Heart, AlertCircle, Sparkles } from 'lucide-react';

const PregnancyJourney = () => {
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [selectedWeek, setSelectedWeek] = useState(1);

  const monthsData = [
    { month: 1, weeks: '1-4', size: 'Poppy seed', development: 'Fertilization occurs; the embryo implants in the uterine wall. Neural tube begins forming.', symptoms: ['Missed period', 'Mild cramping', 'Fatigue', 'Breast tenderness'], precautions: ['Start prenatal vitamins with folic acid', 'Avoid alcohol and smoking', 'Schedule first prenatal appointment'] },
    { month: 2, weeks: '5-8', size: 'Kidney bean', development: 'Heart starts beating. Facial features begin forming. Arms and legs appear as buds.', symptoms: ['Morning sickness', 'Frequent urination', 'Food aversions', 'Mood swings'], precautions: ['Eat small frequent meals', 'Stay hydrated', 'Get plenty of rest', 'Avoid raw fish and unpasteurized dairy'] },
    { month: 3, weeks: '9-13', size: 'Lime', development: 'All major organs formed. Baby can make facial expressions and move limbs. External genitalia developing.', symptoms: ['Nausea improving', 'Visible weight gain', 'Constipation', 'Heartburn'], precautions: ['Continue prenatal vitamins', 'Start gentle exercise', 'Sleep on left side', 'First trimester screening tests'] },
    { month: 4, weeks: '14-17', size: 'Avocado', development: 'Skeleton ossifying. Baby can hear sounds. Fine hair (lanugo) develops on skin.', symptoms: ['Energy returning', 'Growing belly', 'Round ligament pain', 'Nasal congestion'], precautions: ['Consider anatomy scan scheduling', 'Start pelvic floor exercises', 'Maintain balanced nutrition', 'Stay active with safe exercises'] },
    { month: 5, weeks: '18-22', size: 'Banana', development: 'Baby practices swallowing. Hair, eyebrows, eyelashes visible. Vernix coats skin.', symptoms: ['Feeling baby move', 'Leg cramps', 'Shortness of breath', 'Stretch marks'], precautions: ['Anatomy ultrasound', 'Begin discussing birth plans', 'Monitor baby movements', 'Calcium-rich diet'] },
    { month: 6, weeks: '23-27', size: 'Head of lettuce', development: 'Lungs develop surfactant. Eyes can open and close. Baby responds to external stimuli.', symptoms: ['Braxton Hicks contractions', 'Back pain', 'Swelling feet', 'Stronger kicks'], precautions: ['Glucose screening test', 'Childbirth education classes', 'Pelvic floor exercises', 'Iron-rich foods'] },
    { month: 7, weeks: '28-31', size: 'Eggplant', development: 'Brain development accelerates. Baby can distinguish between light and dark. Fat deposits begin.', symptoms: ['Rib discomfort', 'Heartburn', 'Trouble sleeping', 'Frequent bathroom trips'], precautions: ['Tdap vaccine recommended', 'Count fetal kicks daily', 'Prepare nursery', 'Discuss birth plan'] },
    { month: 8, weeks: '32-35', size: 'Pineapple', development: 'Rapid weight gain. Baby turns head-down position. Lungs nearly fully developed.', symptoms: ['Shortness of breath', 'Heartburn', 'Swollen ankles', 'Pelvic pressure'], precautions: ['Weekly prenatal visits begin soon', 'Pack hospital bag', 'Install car seat', 'Watch for preterm labor signs'] },
    { month: 9, weeks: '36-40', size: 'Watermelon', development: 'Baby is fully developed. Dropping lower in pelvis. Ready for birth.', symptoms: ['Baby dropping', 'Increased pelvic pressure', 'Loose stools', 'Nesting instinct'], precautions: ['Monitor for labor signs', 'Group B Strep test', 'Finalize birth plan', 'Track contractions'] }
  ];

  const weekHighlights = [
    'Conception and implantation', 'Cell division and zygote formation', 'Embryo begins forming', 'Neural tube develops',
    'Heart begins to beat', 'Facial features forming', 'Tiny limb buds appear', 'Organs developing',
    'Fingers and toes forming', 'Embryo becomes fetus', 'Nails start growing', 'Movement begins',
    'Vocal cords forming', 'Thin layer of fat forms', 'Skin thickens', 'Skeleton hardening',
    'Eyes can perceive light', 'Hearing developing', 'Senses becoming sharper', 'Halfway point reached!',
    'Taste buds forming', 'Eyebrows and eyelashes appear', 'Viability milestone', 'Unique fingerprints form',
    'Lungs produce surfactant', 'Eyes open for first time', 'Brain activity increases', 'Baby recognizes voice',
    'Red blood cells produced', 'Muscles and lungs maturing', 'Baby practicing breathing', 'Bones fully developed',
    'Skin becomes smooth', 'Antibodies passed from mom', 'Kidneys fully developed', 'Baby considered early term',
    'Vernix and lanugo shedding', 'Firm grasp developed', 'Baby in birth position', 'Ready for birth!'
  ];

  const weeksData = weekHighlights.map((h, i) => ({
    week: i + 1,
    trimester: i < 13 ? 'First' : i < 27 ? 'Second' : 'Third',
    highlight: h
  }));

  const currentMonthData = monthsData[selectedMonth - 1];
  const currentWeekData = weeksData[selectedWeek - 1];
  const progressPercent = (selectedWeek / 40) * 100;

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="pregnancyjourney-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Pregnancy Journey</h1>
          <p className="text-base text-[#475569] font-manrope">Follow your baby's amazing development week by week</p>
        </div>

        <Tabs defaultValue="monthly" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="monthly" data-testid="monthly-tab">Monthly Guide</TabsTrigger>
            <TabsTrigger value="weekly" data-testid="weekly-tab">Weekly Updates</TabsTrigger>
          </TabsList>

          <TabsContent value="monthly" className="space-y-6 mt-6">
            <div className="flex flex-wrap gap-2">
              {monthsData.map((m) => (
                <button
                  key={m.month}
                  onClick={() => setSelectedMonth(m.month)}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all font-outfit ${
                    selectedMonth === m.month
                      ? 'bg-medical-blue text-white shadow-md'
                      : 'bg-white border border-[#D1E8FA] text-[#475569] hover:bg-medical-blue/10'
                  }`}
                  data-testid={`month-tab-${m.month}`}
                >
                  Month {m.month}
                </button>
              ))}
            </div>

            <motion.div
              key={selectedMonth}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid md:grid-cols-2 gap-6"
            >
              <Card className="border-[#D1E8FA] shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-medical-blue/10 rounded-xl flex items-center justify-center">
                      <Baby className="h-6 w-6 text-medical-blue" />
                    </div>
                    <CardTitle className="font-outfit">Month {currentMonthData.month}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-medical-lightbg rounded-xl p-4">
                      <p className="text-xs text-medical-blue font-semibold uppercase tracking-wide">Weeks</p>
                      <p className="text-lg font-bold text-[#1E293B] font-outfit">{currentMonthData.weeks}</p>
                    </div>
                    <div className="bg-medical-lightbg rounded-xl p-4">
                      <p className="text-xs text-medical-blue font-semibold uppercase tracking-wide">Size</p>
                      <p className="text-lg font-bold text-[#1E293B] font-outfit">{currentMonthData.size}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-medical-blue mb-2 font-outfit">Development</p>
                    <p className="text-sm text-[#475569] font-manrope">{currentMonthData.development}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-[#D1E8FA] shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-medical-green/10 rounded-xl flex items-center justify-center">
                      <Heart className="h-6 w-6 text-medical-green" />
                    </div>
                    <CardTitle className="font-outfit">Common Symptoms</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentMonthData.symptoms.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Sparkles className="h-4 w-4 text-medical-green mt-1 flex-shrink-0" />
                        <span className="text-sm text-[#475569] font-manrope">{s}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-[#D1E8FA] shadow-sm md:col-span-2">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-500/10 rounded-xl flex items-center justify-center">
                      <AlertCircle className="h-6 w-6 text-orange-500" />
                    </div>
                    <CardTitle className="font-outfit">Important Precautions</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {currentMonthData.precautions.map((p, i) => (
                      <div key={i} className="flex items-start gap-2 bg-medical-lightbg rounded-xl p-3">
                        <span className="text-medical-blue font-bold">{i + 1}.</span>
                        <span className="text-sm text-[#475569] font-manrope">{p}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="weekly" className="space-y-6 mt-6">
            <Card className="border-[#D1E8FA] shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-outfit font-bold text-[#1E293B]">Week {selectedWeek}</h3>
                  <Badge className={currentWeekData.trimester === 'First' ? 'bg-medical-blue' : currentWeekData.trimester === 'Second' ? 'bg-medical-green' : 'bg-purple-500'}>
                    {currentWeekData.trimester} Trimester
                  </Badge>
                </div>
                <Progress value={progressPercent} className="h-3 mb-4" />
                <p className="text-sm text-[#475569] font-manrope mb-6">{progressPercent.toFixed(0)}% of your journey complete</p>
                <div className="bg-gradient-to-br from-medical-blue/10 to-medical-green/10 rounded-xl p-6">
                  <p className="text-xs text-medical-blue font-semibold uppercase tracking-wide mb-2">This Week's Highlight</p>
                  <p className="text-lg text-[#1E293B] font-outfit font-medium">{currentWeekData.highlight}</p>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-10 gap-2">
              {weeksData.map((w) => (
                <button
                  key={w.week}
                  onClick={() => setSelectedWeek(w.week)}
                  className={`aspect-square rounded-xl font-semibold transition-all font-outfit ${
                    selectedWeek === w.week
                      ? 'bg-medical-blue text-white shadow-md scale-110'
                      : 'bg-white border border-[#D1E8FA] text-[#475569] hover:bg-medical-blue/10'
                  }`}
                  data-testid={`week-button-${w.week}`}
                >
                  {w.week}
                </button>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default PregnancyJourney;
