'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Beaker, Gamepad2, BookOpen, Check, Download, Microscope } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Image from 'next/image'
import Header from '@/components/Header'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    console.log('🏠 Home page - loading:', loading, 'user:', user)
    if (!loading && user) {
      console.log('🚀 Redirecting to dashboard...')
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <Header />

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold text-gray-900 mb-8 leading-tight">
            Биология виртуалды зертханасына<br />
            <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              қош келдіңіз!
            </span>
          </h2>
          <p className="text-xl text-gray-700 mb-12 max-w-4xl mx-auto leading-relaxed">
            Оқушыларға арналған заманауи білім беру платформасы. Зертханалық жұмыстар, 
            STEAM материалдары, мұғалімдерге арналған арнайы бөлім және файлдарды жүктеу мүмкіндігі.
          </p>
          <div className="flex justify-center space-x-6">
            <Link href="/auth/register">
              <Button size="lg" className="text-lg px-10 py-4 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 shadow-xl">
                Жұмысты бастау
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="text-lg px-10 py-4 border-2 border-green-300 text-green-700 hover:bg-green-50">
                Жүйеге кіру
              </Button>
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-4 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Beaker className="h-12 w-12 text-white" />
              </div>
              <CardTitle className="text-xl text-gray-800">Зертханалық жұмыстар</CardTitle>
              <CardDescription className="text-gray-600 leading-relaxed">
                Толық каталог зертханалық жұмыстар сипаттамалары, фотосуреттері және жүктеп алу материалдарымен
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Microscope className="h-12 w-12 text-white" />
              </div>
              <CardTitle className="text-xl text-gray-800">Практикалық зерттеулер</CardTitle>
              <CardDescription className="text-gray-600 leading-relaxed">
                Биология пәні бойынша практикалық зерттеулер, эксперименттер және зертханалық талдаулар
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/70 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="h-12 w-12 text-white" />
              </div>
              <CardTitle className="text-xl text-gray-800">Мұғалімдерге арналған материалдар</CardTitle>
              <CardDescription className="text-gray-600 leading-relaxed">
                Мұғалімдерге арналған арнайы ресурстар мен әдістемелік материалдар
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Advantages */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-2xl p-12 mb-16">
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-800">Артықшылықтарымыз</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Зертханалық жұмыстарды виртуалды ортада орындау</p>
              </div>
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Практикалық зерттеулер мен эксперименттер</p>
              </div>
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Мұғалімдерге арналған арнайы бөлім</p>
              </div>
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Файлдарды оңай жүктеу және жүктеп алу</p>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Рөлдік модель бойынша қатысушыларды басқару</p>
              </div>
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Сынып бойынша іздеу және сүзгілеу</p>
              </div>
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Заманауи және қолжетімді интерфейс</p>
              </div>
              <div className="flex items-start space-x-4">
                <Check className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                <p className="text-gray-700 text-lg">Қауіпсіз файл сақтау жүйесі</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mission Section */}
        <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-3xl shadow-2xl p-12 mb-16 text-white">
          <h3 className="text-3xl font-bold text-center mb-8">Біздің миссиямыз</h3>
          <p className="text-xl text-center leading-relaxed max-w-4xl mx-auto">
            Біз оқушылардың биология пәніне деген қызығушылығын арттыру және олардың білім алу процесін 
            қызықты әрі тиімді ету үшін заманауи технологияларды пайдаланамыз. Біздің мақсатымыз - 
            әр оқушының потенциалын толық ашу және олардың ғылыми ойлауын дамыту.
          </p>
        </div>

        {/* Photos Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-blue-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
              <h4 className="text-2xl font-bold text-gray-800 mb-4">Зертханалық жұмыстар</h4>
              <p className="text-gray-600 mb-6">Оқушылар үшін дайындалған практикалық зертханалық жұмыстар</p>
              <div className="relative overflow-hidden rounded-lg">
        <Image
                  src="/photo_num1.jpeg"
                  alt="Зертханалық жұмыстар мысалы"
                  width={300}
                  height={200}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                  <p className="text-white font-semibold">Зертханалық жұмыстар мысалы</p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl">
              <h4 className="text-2xl font-bold text-gray-800 mb-4">Практикалық зерттеулер</h4>
              <p className="text-gray-600 mb-6">Биология пәні бойынша практикалық зерттеулер, эксперименттер және зертханалық талдаулар</p>
              <div className="relative overflow-hidden rounded-lg">
            <Image
                  src="/photo_num2.jpeg"
                  alt="Практикалық зерттеулер мысалы"
                  width={300}
                  height={200}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                  <p className="text-white font-semibold">Практикалық зерттеулер мысалы</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold mb-6">Автор жайлы</h3>
              <p className="text-lg text-gray-300 leading-relaxed mb-8">
                Бұл жобаның авторы Омарова Ұлжалғас – биология пәні мұғалімі. 
                Ол оқушыларға биологияны қызықты әрі қолжетімді ету үшін осы сайтты дайындады. 
                Жоба білім беру процесін жеңілдетуге бағытталған.
              </p>
              <div className="flex items-center space-x-4">
                <Button 
                  onClick={() => window.open('/portfolio.pdf', '_blank')}
                  className="bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 px-6 py-3"
                >
                  <Download className="h-5 w-5 mr-2" />
                  📄 Портфолио
                </Button>
              </div>
            </div>
            <div className="text-center">
              <div 
                className="cursor-pointer group"
                onClick={() => window.open('/portfolio.pdf', '_blank')}
              >
                <div className="relative overflow-hidden rounded-2xl shadow-2xl group-hover:shadow-3xl transition-all duration-300">
          <Image
                    src="/skrin.png"
                    alt="Автор портреті"
                    width={300}
                    height={400}
                    className="w-full h-auto group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                    <p className="text-white font-semibold">Портфолионы көру</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 mt-12 pt-8 text-center">
            <p className="text-gray-400">
              &copy; 2024 Биология виртуалды зертханасы. Барлық құқықтар қорғалған.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
