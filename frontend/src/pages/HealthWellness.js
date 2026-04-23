import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Apple, Activity, Brain, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

const HealthWellness = () => {
  const eatFoods = [
    'Leafy greens (spinach, kale)', 'Lean proteins (chicken, fish low in mercury)',
    'Whole grains (oats, quinoa, brown rice)', 'Dairy products (milk, yogurt, cheese)',
    'Fresh fruits (berries, oranges, apples)', 'Legumes (lentils, beans, chickpeas)',
    'Eggs (well-cooked)', 'Nuts and seeds (almonds, walnuts, chia)'
  ];

  const avoidFoods = [
    'Raw or undercooked fish (sushi)', 'High-mercury fish (shark, swordfish)',
    'Unpasteurized dairy products', 'Raw or undercooked eggs',
    'Deli meats and cold cuts (unheated)', 'Alcohol (completely avoid)',
    'Excessive caffeine (limit 200mg/day)', 'Raw sprouts and unwashed produce'
  ];

  const exercises = [
    { name: 'Walking', duration: '30 min daily', benefit: 'Improves cardiovascular health', safe: 'All trimesters' },
    { name: 'Prenatal Yoga', duration: '20-45 min', benefit: 'Flexibility, reduced stress', safe: 'All trimesters' },
    { name: 'Swimming', duration: '30 min', benefit: 'Low-impact full body workout', safe: 'All trimesters' },
    { name: 'Pelvic Floor Exercises', duration: '10 min', benefit: 'Prepares for labor', safe: 'All trimesters' },
    { name: 'Stationary Cycling', duration: '20-30 min', benefit: 'Cardio without falls risk', safe: 'First & second trimester' },
    { name: 'Light Weightlifting', duration: '20 min', benefit: 'Maintains muscle tone', safe: 'With modifications' }
  ];

  const yogaPoses = [
    { name: 'Cat-Cow Pose', benefit: 'Relieves back pain, improves posture' },
    { name: 'Child\'s Pose (modified)', benefit: 'Stretches hips, reduces stress' },
    { name: 'Warrior II', benefit: 'Builds strength and stability' },
    { name: 'Pigeon Pose', benefit: 'Opens hips, relieves sciatica' },
    { name: 'Legs Up the Wall', benefit: 'Reduces swelling in legs' },
    { name: 'Butterfly Pose', benefit: 'Prepares hips for childbirth' }
  ];

  const mentalTips = [
    'Practice daily mindfulness meditation', 'Join prenatal support groups',
    'Maintain a pregnancy journal', 'Talk openly with your partner',
    'Get 7-9 hours of quality sleep', 'Practice gratitude daily',
    'Seek professional help when needed', 'Connect with other expecting mothers'
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="healthwellness-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Health & Wellness</h1>
          <p className="text-base text-[#475569] font-manrope">Complete guide to healthy pregnancy</p>
        </div>

        <Tabs defaultValue="nutrition">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 max-w-2xl">
            <TabsTrigger value="nutrition" data-testid="nutrition-tab">Nutrition</TabsTrigger>
            <TabsTrigger value="exercise" data-testid="exercise-tab">Exercise</TabsTrigger>
            <TabsTrigger value="yoga" data-testid="yoga-tab">Yoga</TabsTrigger>
            <TabsTrigger value="mental" data-testid="mental-tab">Mental Health</TabsTrigger>
          </TabsList>

          <TabsContent value="nutrition" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-medical-green/30 shadow-sm bg-gradient-to-br from-medical-green/5 to-transparent">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-8 w-8 text-medical-green" />
                    <CardTitle className="font-outfit text-medical-green">Foods to Eat</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {eatFoods.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Apple className="h-4 w-4 text-medical-green mt-1 flex-shrink-0" />
                        <span className="text-sm text-[#475569] font-manrope">{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="border-red-300 shadow-sm bg-gradient-to-br from-red-50 to-transparent">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <XCircle className="h-8 w-8 text-red-500" />
                    <CardTitle className="font-outfit text-red-600">Foods to Avoid</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {avoidFoods.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-500 mt-1 flex-shrink-0" />
                        <span className="text-sm text-[#475569] font-manrope">{f}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card className="border-[#D1E8FA] shadow-sm">
              <CardHeader>
                <CardTitle className="font-outfit">Trimester-wise Nutrition Plan</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-4">
                <div className="bg-medical-lightbg rounded-xl p-4">
                  <h4 className="font-semibold text-medical-blue font-outfit mb-2">First Trimester</h4>
                  <p className="text-sm text-[#475569] font-manrope">Focus on folic acid, iron, B vitamins. Eat small frequent meals to manage nausea.</p>
                </div>
                <div className="bg-medical-lightbg rounded-xl p-4">
                  <h4 className="font-semibold text-medical-blue font-outfit mb-2">Second Trimester</h4>
                  <p className="text-sm text-[#475569] font-manrope">Increase calories by 340/day. Focus on calcium, protein, and omega-3s.</p>
                </div>
                <div className="bg-medical-lightbg rounded-xl p-4">
                  <h4 className="font-semibold text-medical-blue font-outfit mb-2">Third Trimester</h4>
                  <p className="text-sm text-[#475569] font-manrope">Add 450 calories/day. Emphasize iron, vitamin K, and healthy fats.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="exercise" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exercises.map((ex, i) => (
                <Card key={i} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all" data-testid={`exercise-card-${i}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-medical-blue/10 rounded-xl flex items-center justify-center">
                        <Activity className="h-5 w-5 text-medical-blue" />
                      </div>
                      <CardTitle className="font-outfit text-lg">{ex.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm text-[#475569] font-manrope"><strong>Duration:</strong> {ex.duration}</p>
                    <p className="text-sm text-[#475569] font-manrope"><strong>Benefit:</strong> {ex.benefit}</p>
                    <p className="text-xs text-medical-green font-semibold">{ex.safe}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="yoga" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {yogaPoses.map((pose, i) => (
                <Card key={i} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all" data-testid={`yoga-card-${i}`}>
                  <CardHeader>
                    <CardTitle className="font-outfit text-lg">{pose.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-[#475569] font-manrope">{pose.benefit}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="mental" className="space-y-6 mt-6">
            <Card className="border-[#D1E8FA] shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Brain className="h-8 w-8 text-medical-blue" />
                  <CardTitle className="font-outfit">Mental Wellness Tips</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {mentalTips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 bg-medical-lightbg rounded-xl p-3">
                      <CheckCircle2 className="h-5 w-5 text-medical-green mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-[#475569] font-manrope">{tip}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default HealthWellness;
