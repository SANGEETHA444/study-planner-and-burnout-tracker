import { Link } from 'react-router-dom'
import { 
  BookOpen, 
  Brain, 
  Heart, 
  Target, 
  Clock, 
  TrendingUp,
  Shield,
  Users,
  Star,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

const LandingPage = () => {
  const features = [
    {
      icon: Brain,
      title: 'Smart Analytics',
      description: 'Track your study patterns, productivity trends, and learning progress with intelligent insights.',
      color: 'primary'
    },
    {
      icon: Heart,
      title: 'Burnout Detection',
      description: 'Monitor stress levels, sleep patterns, and wellness indicators to prevent academic burnout.',
      color: 'secondary'
    },
    {
      icon: Target,
      title: 'Goal Management',
      description: 'Set and track daily, weekly, and monthly study goals with progress visualization.',
      color: 'success'
    },
    {
      icon: Clock,
      title: 'Focus Timer',
      description: 'Use Pomodoro and custom focus sessions to maximize productivity and maintain concentration.',
      color: 'warning'
    },
    {
      icon: TrendingUp,
      title: 'Progress Tracking',
      description: 'Visualize your academic journey with comprehensive charts and performance metrics.',
      color: 'primary'
    },
    {
      icon: Shield,
      title: 'Wellness Protection',
      description: 'Get personalized recommendations to maintain mental and physical wellbeing.',
      color: 'accent'
    }
  ]

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Computer Science Student',
      content: 'Smart Study Planner helped me identify my burnout patterns and improve my study-life balance. My grades have never been better!',
      rating: 5
    },
    {
      name: 'Michael Rodriguez',
      role: 'Engineering Student',
      content: 'The focus timer and analytics features completely transformed how I study. I\'m more productive and less stressed.',
      rating: 5
    },
    {
      name: 'Emily Johnson',
      role: 'Medical Student',
      content: 'The burnout detection system is a lifesaver. It helped me recognize when I was pushing too hard and needed a break.',
      rating: 5
    }
  ]

  const benefits = [
    'Prevent academic burnout before it happens',
    'Optimize your study schedule for maximum efficiency',
    'Track progress across all subjects and topics',
    'Maintain healthy study-life balance',
    'Get personalized wellness recommendations',
    'Achieve your academic goals sustainably'
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-secondary-50 py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center mb-6">
                <div className="bg-primary-600 rounded-lg p-2 mr-3">
                  <BookOpen className="h-6 w-6 text-white" />
                </div>
                <span className="text-primary-600 font-semibold">Trusted by 10,000+ Students</span>
              </div>
              
              <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Study Smarter, Not Harder.
                <span className="block text-primary-600">Prevent Burnout.</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                The ultimate study companion that helps you track your learning, 
                monitor your wellbeing, and achieve academic success without sacrificing your health.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link
                  to="/register"
                  className="btn btn-primary btn-lg px-8 py-4 text-lg inline-flex items-center justify-center"
                >
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline btn-lg px-8 py-4 text-lg"
                >
                  Sign In
                </Link>
              </div>
              
              <div className="flex items-center gap-6 text-gray-600">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-success-500 mr-2" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-success-500 mr-2" />
                  <span>Free forever plan</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-primary-50 rounded-lg p-4">
                    <Brain className="h-8 w-8 text-primary-600 mb-2" />
                    <p className="text-sm font-semibold text-gray-900">Smart Analytics</p>
                    <p className="text-xs text-gray-600">Track your progress</p>
                  </div>
                  <div className="bg-secondary-50 rounded-lg p-4">
                    <Heart className="h-8 w-8 text-secondary-600 mb-2" />
                    <p className="text-sm font-semibold text-gray-900">Wellness Monitor</p>
                    <p className="text-xs text-gray-600">Stay healthy</p>
                  </div>
                  <div className="bg-success-50 rounded-lg p-4">
                    <Target className="h-8 w-8 text-success-600 mb-2" />
                    <p className="text-sm font-semibold text-gray-900">Goal Tracking</p>
                    <p className="text-xs text-gray-600">Achieve more</p>
                  </div>
                  <div className="bg-warning-50 rounded-lg p-4">
                    <Clock className="h-8 w-8 text-warning-600 mb-2" />
                    <p className="text-sm font-semibold text-gray-900">Focus Timer</p>
                    <p className="text-xs text-gray-600">Study better</p>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Join 10,000+ Students</p>
                      <p className="text-xs text-gray-600">Already improving their studies</p>
                    </div>
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 bg-primary-200 rounded-full border-2 border-white"></div>
                      <div className="w-8 h-8 bg-secondary-200 rounded-full border-2 border-white"></div>
                      <div className="w-8 h-8 bg-success-200 rounded-full border-2 border-white"></div>
                      <div className="w-8 h-8 bg-warning-200 rounded-full border-2 border-white flex items-center justify-center">
                        <span className="text-xs font-semibold text-gray-700">+10k</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Comprehensive tools designed to help you study effectively while maintaining your wellbeing
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card card-hover text-center">
                <div className={`inline-flex items-center justify-center w-16 h-16 bg-${feature.color}-100 rounded-lg mb-6 mx-auto`}>
                  <feature.icon className={`h-8 w-8 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why Students Choose Smart Study Planner
              </h2>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start">
                    <CheckCircle className="h-6 w-6 text-success-500 mr-3 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="text-center mb-6">
                <Users className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Join Our Community</h3>
                <p className="text-gray-600">Connect with thousands of students achieving academic success</p>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-primary-600">10K+</p>
                  <p className="text-sm text-gray-600">Active Students</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-success-600">95%</p>
                  <p className="text-sm text-gray-600">Success Rate</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-warning-600">4.9</p>
                  <p className="text-sm text-gray-600">User Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Loved by Students Worldwide
            </h2>
            <p className="text-xl text-gray-600">
              See what our users have to say about their experience
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-warning-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mr-4"></div>
                  <div>
                    <p className="font-semibold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Transform Your Study Journey?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of students who are already studying smarter and achieving better results.
          </p>
          <Link
            to="/register"
            className="btn bg-white text-primary-600 hover:bg-gray-50 btn-lg px-8 py-4 text-lg inline-flex items-center"
          >
            Get Started Free
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
          <p className="text-white/80 mt-4 text-sm">
            No credit card required · Free forever plan available
          </p>
        </div>
      </section>
    </div>
  )
}

export default LandingPage
