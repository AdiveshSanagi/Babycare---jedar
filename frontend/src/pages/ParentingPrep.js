import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Baby, Heart, Stethoscope, Users, CheckSquare } from 'lucide-react';

const ParentingPrep = () => {
  const laborSigns = [
    { sign: 'Regular contractions', description: 'Contractions every 5 minutes for at least 1 hour' },
    { sign: 'Water breaking', description: 'Sudden gush or slow trickle of amniotic fluid' },
    { sign: 'Bloody show', description: 'Passage of mucus plug with blood' },
    { sign: 'Lower back pain', description: 'Persistent, dull ache in lower back' },
    { sign: 'Cervical changes', description: 'Cervix begins to dilate and efface' },
    { sign: 'Nesting instinct', description: 'Sudden urge to clean and organize' }
  ];

  const hospitalChecklist = {
    'For Mom': ['Insurance card and ID', 'Birth plan copies', 'Comfortable robe', 'Toiletries', 'Phone charger', 'Snacks and drinks', 'Going home outfit', 'Nursing bras'],
    'For Baby': ['Car seat (installed)', 'Going home outfit', 'Receiving blanket', 'Diapers', 'Socks and mittens', 'Hat', 'Baby book for footprints'],
    'For Partner': ['Comfortable clothes', 'Snacks', 'Camera/phone', 'Pillow', 'Phone charger', 'Cash for parking']
  };

  const newbornCare = [
    { topic: 'Feeding', tips: 'Breastfeed every 2-3 hours or formula feed 2-3 oz every 3-4 hours' },
    { topic: 'Sleeping', tips: 'Newborns sleep 16-18 hours. Always place on back to sleep' },
    { topic: 'Diapering', tips: 'Change every 2-3 hours or when wet/soiled. Expect 8-12 diapers/day' },
    { topic: 'Bathing', tips: 'Sponge bath until umbilical cord falls off. Bathe 2-3 times per week' },
    { topic: 'Umbilical Care', tips: 'Keep clean and dry. Falls off in 1-3 weeks naturally' },
    { topic: 'Temperature', tips: 'Use digital thermometer. Call doctor if above 100.4°F (38°C)' }
  ];

  const breastfeedingTips = [
    'Start within the first hour of birth',
    'Look for proper latch: wide open mouth, lips flanged out',
    'Feed on demand, 8-12 times in 24 hours',
    'Stay hydrated - drink at least 8 glasses of water daily',
    'Eat balanced meals with extra 500 calories',
    'Rest when baby sleeps',
    'Seek help from lactation consultants if needed',
    'Pump and store milk for convenience'
  ];

  const partnerSupport = [
    'Attend prenatal appointments together', 'Learn about pregnancy changes',
    'Take birthing classes together', 'Help with household chores',
    'Be patient with mood changes', 'Plan the nursery together',
    'Prepare meals in advance', 'Be present during labor'
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="parentingprep-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Parenting Preparation</h1>
          <p className="text-base text-[#475569] font-manrope">Get ready for the most beautiful journey of your life</p>
        </div>

        <Tabs defaultValue="labor">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 max-w-3xl">
            <TabsTrigger value="labor" data-testid="labor-tab">Labor</TabsTrigger>
            <TabsTrigger value="checklist" data-testid="checklist-tab">Checklist</TabsTrigger>
            <TabsTrigger value="newborn" data-testid="newborn-tab">Newborn</TabsTrigger>
            <TabsTrigger value="feeding" data-testid="feeding-tab">Feeding</TabsTrigger>
            <TabsTrigger value="partner" data-testid="partner-tab">Partner</TabsTrigger>
          </TabsList>

          <TabsContent value="labor" className="space-y-6 mt-6">
            <Card className="border-[#D1E8FA] shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Stethoscope className="h-8 w-8 text-medical-blue" />
                  <CardTitle className="font-outfit">Signs of Labor</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4">
                {laborSigns.map((s, i) => (
                  <div key={i} className="bg-medical-lightbg rounded-xl p-4" data-testid={`labor-sign-${i}`}>
                    <h4 className="font-semibold text-medical-blue font-outfit mb-2">{s.sign}</h4>
                    <p className="text-sm text-[#475569] font-manrope">{s.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="checklist" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-3 gap-6">
              {Object.entries(hospitalChecklist).map(([category, items]) => (
                <Card key={category} className="border-[#D1E8FA] shadow-sm">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <CheckSquare className="h-6 w-6 text-medical-green" />
                      <CardTitle className="font-outfit text-lg">{category}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-2 h-2 bg-medical-blue rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-sm text-[#475569] font-manrope">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="newborn" className="space-y-6 mt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {newbornCare.map((care, i) => (
                <Card key={i} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all" data-testid={`newborn-card-${i}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-medical-blue/10 rounded-xl flex items-center justify-center">
                        <Baby className="h-5 w-5 text-medical-blue" />
                      </div>
                      <CardTitle className="font-outfit text-lg">{care.topic}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-[#475569] font-manrope">{care.tips}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="feeding" className="space-y-6 mt-6">
            <Card className="border-[#D1E8FA] shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Heart className="h-8 w-8 text-medical-green" />
                  <CardTitle className="font-outfit">Breastfeeding Tips</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {breastfeedingTips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2 bg-medical-lightbg rounded-xl p-3">
                      <Badge className="bg-medical-green">{i + 1}</Badge>
                      <span className="text-sm text-[#475569] font-manrope">{tip}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="partner" className="space-y-6 mt-6">
            <Card className="border-[#D1E8FA] shadow-sm">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-medical-blue" />
                  <CardTitle className="font-outfit">How Partners Can Support</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {partnerSupport.map((s, i) => (
                    <div key={i} className="flex items-start gap-2 bg-medical-lightbg rounded-xl p-3">
                      <Heart className="h-5 w-5 text-medical-blue mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-[#475569] font-manrope">{s}</span>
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

export default ParentingPrep;
