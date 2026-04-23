import React from 'react';
import DashboardLayout from '../components/DashboardLayout';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { FileText, Video, Headphones, ShoppingBag, Stethoscope, Heart } from 'lucide-react';

const Resources = () => {
  const articles = [
    { title: 'Understanding Morning Sickness', category: 'Pregnancy', readTime: '5 min', excerpt: 'Learn about causes and effective remedies for morning sickness during early pregnancy.' },
    { title: 'Essential Prenatal Vitamins Guide', category: 'Nutrition', readTime: '8 min', excerpt: 'Discover which vitamins are crucial for you and your baby\'s development.' },
    { title: 'Preparing Your Body for Labor', category: 'Labor', readTime: '10 min', excerpt: 'Physical and mental preparation strategies for a smoother birthing experience.' },
    { title: 'Creating a Safe Nursery', category: 'Parenting', readTime: '7 min', excerpt: 'Essential safety guidelines and product recommendations for your baby\'s room.' }
  ];

  const videos = [
    { title: 'Prenatal Yoga for Beginners', duration: '25 min', category: 'Exercise' },
    { title: 'Breastfeeding Techniques', duration: '15 min', category: 'Feeding' },
    { title: 'Labor Breathing Exercises', duration: '20 min', category: 'Labor' },
    { title: 'Newborn Bath Time Guide', duration: '12 min', category: 'Parenting' }
  ];

  const podcasts = [
    { title: 'The Pregnancy Podcast', episodes: '150+ episodes', category: 'General' },
    { title: 'Birth Stories Weekly', episodes: '80+ episodes', category: 'Labor' },
    { title: 'Mom Talk Mondays', episodes: '200+ episodes', category: 'Parenting' },
    { title: 'Pregnancy Nutrition', episodes: '45+ episodes', category: 'Nutrition' }
  ];

  const productReviews = [
    { product: 'Prenatal Vitamin Brands', rating: 4.8, reviews: '2.3k reviews' },
    { product: 'Pregnancy Pillows', rating: 4.6, reviews: '1.8k reviews' },
    { product: 'Baby Monitors', rating: 4.7, reviews: '3.1k reviews' },
    { product: 'Nursing Bras', rating: 4.5, reviews: '1.2k reviews' }
  ];

  const providers = [
    { name: 'Dr. Sarah Mitchell', specialty: 'OB-GYN', location: 'New York, NY', rating: 5.0 },
    { name: 'Dr. James Chen', specialty: 'Midwife', location: 'Los Angeles, CA', rating: 4.9 },
    { name: 'Dr. Priya Sharma', specialty: 'Pediatrician', location: 'Chicago, IL', rating: 5.0 },
    { name: 'Dr. Michael Roberts', specialty: 'Lactation Consultant', location: 'Houston, TX', rating: 4.8 }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8" data-testid="resources-page">
        <div>
          <h1 className="text-4xl font-outfit font-bold text-[#1E293B] mb-2">Resources</h1>
          <p className="text-base text-[#475569] font-manrope">Your comprehensive pregnancy knowledge hub</p>
        </div>

        <Tabs defaultValue="articles">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 max-w-4xl">
            <TabsTrigger value="articles" data-testid="articles-tab">Articles</TabsTrigger>
            <TabsTrigger value="videos" data-testid="videos-tab">Videos</TabsTrigger>
            <TabsTrigger value="podcasts" data-testid="podcasts-tab">Podcasts</TabsTrigger>
            <TabsTrigger value="products" data-testid="products-tab">Products</TabsTrigger>
            <TabsTrigger value="providers" data-testid="providers-tab">Providers</TabsTrigger>
            <TabsTrigger value="support" data-testid="support-tab">Support</TabsTrigger>
          </TabsList>

          <TabsContent value="articles" className="space-y-4 mt-6">
            <div className="grid md:grid-cols-2 gap-4">
              {articles.map((article, i) => (
                <Card key={article.title} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all cursor-pointer" data-testid={`article-card-${i}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="bg-medical-blue">{article.category}</Badge>
                      <span className="text-xs text-[#475569]">{article.readTime} read</span>
                    </div>
                    <CardTitle className="font-outfit text-lg">{article.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-[#475569] font-manrope">{article.excerpt}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="videos" className="space-y-4 mt-6">
            <div className="grid md:grid-cols-2 gap-4">
              {videos.map((video, i) => (
                <Card key={video.title} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all cursor-pointer" data-testid={`video-card-${i}`}>
                  <CardHeader>
                    <div className="aspect-video bg-gradient-to-br from-medical-blue to-medical-green rounded-xl flex items-center justify-center mb-4">
                      <Video className="h-16 w-16 text-white" />
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <Badge className="bg-medical-green">{video.category}</Badge>
                      <span className="text-xs text-[#475569]">{video.duration}</span>
                    </div>
                    <CardTitle className="font-outfit text-lg">{video.title}</CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="podcasts" className="space-y-4 mt-6">
            <div className="grid md:grid-cols-2 gap-4">
              {podcasts.map((podcast, i) => (
                <Card key={podcast.title} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all cursor-pointer" data-testid={`podcast-card-${i}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 bg-medical-blue/10 rounded-xl flex items-center justify-center">
                        <Headphones className="h-8 w-8 text-medical-blue" />
                      </div>
                      <div>
                        <CardTitle className="font-outfit text-lg">{podcast.title}</CardTitle>
                        <CardDescription className="font-manrope">{podcast.episodes}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Badge>{podcast.category}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-4 mt-6">
            <div className="grid md:grid-cols-2 gap-4">
              {productReviews.map((product, i) => (
                <Card key={product.product} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all" data-testid={`product-card-${i}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-medical-green/10 rounded-xl flex items-center justify-center">
                        <ShoppingBag className="h-6 w-6 text-medical-green" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="font-outfit text-lg">{product.product}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-yellow-500 font-semibold">★ {product.rating}</span>
                          <span className="text-sm text-[#475569]">({product.reviews})</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="providers" className="space-y-4 mt-6">
            <div className="grid md:grid-cols-2 gap-4">
              {providers.map((provider, i) => (
                <Card key={i} className="border-[#D1E8FA] shadow-sm hover:shadow-md transition-all" data-testid={`provider-card-${i}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-medical-blue/10 rounded-xl flex items-center justify-center">
                        <Stethoscope className="h-6 w-6 text-medical-blue" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="font-outfit text-lg">{provider.name}</CardTitle>
                        <CardDescription className="font-manrope">{provider.specialty}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    <p className="text-sm text-[#475569] font-manrope">📍 {provider.location}</p>
                    <p className="text-sm text-yellow-500 font-semibold">★ {provider.rating} / 5.0</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="support" className="space-y-4 mt-6">
            <Card className="border-[#D1E8FA] shadow-sm bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Heart className="h-8 w-8 text-purple-600" />
                  <CardTitle className="font-outfit">Pregnancy Loss Support</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-base text-[#475569] font-manrope">
                  You are not alone. Our support resources and professional counselors are here to help you through this difficult journey.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-white rounded-xl p-4 border border-[#D1E8FA]">
                    <h4 className="font-semibold text-purple-600 font-outfit mb-2">Grief Support Groups</h4>
                    <p className="text-sm text-[#475569] font-manrope">Weekly online meetings with certified counselors</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-[#D1E8FA]">
                    <h4 className="font-semibold text-purple-600 font-outfit mb-2">24/7 Helpline</h4>
                    <p className="text-sm text-[#475569] font-manrope">Call 1-800-LOSS-SUPPORT anytime</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-[#D1E8FA]">
                    <h4 className="font-semibold text-purple-600 font-outfit mb-2">Memorial Planning</h4>
                    <p className="text-sm text-[#475569] font-manrope">Resources to honor your baby's memory</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-[#D1E8FA]">
                    <h4 className="font-semibold text-purple-600 font-outfit mb-2">Therapy Referrals</h4>
                    <p className="text-sm text-[#475569] font-manrope">Connect with specialized grief therapists</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Resources;
