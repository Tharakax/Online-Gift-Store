import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Gift, Heart, Sparkles, Cake, Snowflake, Sun, Calendar, Star, Moon, Award, Crown } from 'lucide-react';

const HeroSlider = ({ items = [] }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [imageErrors, setImageErrors] = useState({});

    // Fallback images in case the main images fail to load
    const fallbackImages = {
        valentine: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=1200',
        birthday: 'https://images.unsplash.com/photo-1464349153735-7db50ed7c40a?w=1200',
        anniversary: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=1200',
        christmas: 'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=1200',
        mothersDay: 'https://images.unsplash.com/photo-1601758228041-f3f279c5e803?w=1200',
        graduation: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200',
        wedding: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200',
        thankYou: 'https://images.unsplash.com/photo-1513202334523-5bf426aafdb0?w=1200',
        justBecause: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200',
        newBaby: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1200',
        getWell: 'https://images.unsplash.com/photo-1490718720478-364a07a997cd?w=1200',
        congratulations: 'https://images.unsplash.com/photo-1511795409834-432104114fe0?w=1200'
    };

    // Different occasion-based messages with carefully curated themed images
    const occasionSlides = [
        {
            id: 'valentine',
            title: "Surprise the ones you love",
            subtitle: "This Valentine's Day",
            message: "Handpicked gifts that speak the language of love. From timeless classics to modern expressions of affection.",
            image: 'https://images.pexels.com/photos/1029898/pexels-photo-1029898.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.valentine,
            badge: 'Valentine Special',
            badgeIcon: Heart,
            theme: 'from-rose-600/30 to-pink-600/30',
            ctaText: 'Shop Valentine Gifts',
            price: 'Starting at $29',
            occasion: 'Feb 14'
        },
        {
            id: 'birthday',
            title: "Make their day unforgettable",
            subtitle: "Birthday Magic Awaits",
            message: "Find the perfect birthday surprise that celebrates another beautiful year of their journey.",
            image: 'https://images.pexels.com/photos/1702373/pexels-photo-1702373.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.birthday,
            badge: 'Birthday Collection',
            badgeIcon: Cake,
            theme: 'from-purple-600/30 to-blue-600/30',
            ctaText: 'Explore Birthday Gifts',
            price: 'Starting at $19',
            occasion: 'Celebrate'
        },
        {
            id: 'anniversary',
            title: "Celebrate your love story",
            subtitle: "Another Year, Another Memory",
            message: "Mark another milestone with gifts as extraordinary as your journey together.",
            image: 'https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.anniversary,
            badge: 'Anniversary Special',
            badgeIcon: Star,
            theme: 'from-amber-600/30 to-rose-600/30',
            ctaText: 'Find Anniversary Gifts',
            price: 'Starting at $39',
            occasion: 'Together Forever'
        },
        {
            id: 'christmas',
            title: "Spread holiday cheer",
            subtitle: "Magical Christmas Gifts",
            message: "Make this holiday season one to remember with gifts that warm the heart and light up the tree.",
            image: 'https://images.pexels.com/photos/688660/pexels-photo-688660.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.christmas,
            badge: 'Holiday Collection',
            badgeIcon: Snowflake,
            theme: 'from-emerald-600/30 to-cyan-600/30',
            ctaText: 'Shop Holiday Gifts',
            price: 'Starting at $24',
            occasion: 'Dec 25'
        },
        {
            id: 'mothers-day',
            title: "For the one who gave everything",
            subtitle: "Mother's Day Love",
            message: "Show Mom how much she means to you with gifts as beautiful as her love.",
            image: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.mothersDay,
            badge: "Mother's Day",
            badgeIcon: Heart,
            theme: 'from-pink-600/30 to-rose-600/30',
            ctaText: "Shop for Mom",
            price: 'Starting at $34',
            occasion: 'May 12'
        },
        {
            id: 'graduation',
            title: "Celebrate their success",
            subtitle: "Class of 2024",
            message: "Honor their achievement with gifts that mark the beginning of their next great adventure.",
            image: 'https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.graduation,
            badge: 'Graduation',
            badgeIcon: Award,
            theme: 'from-blue-600/30 to-indigo-600/30',
            ctaText: 'Graduation Gifts',
            price: 'Starting at $44',
            occasion: 'Congrats Grad'
        },
        {
            id: 'wedding',
            title: "Wish them a lifetime of happiness",
            subtitle: "Perfect Wedding Gifts",
            message: "Find the perfect gift for the happy couple as they begin their journey together.",
            image: 'https://images.pexels.com/photos/169198/pexels-photo-169198.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.wedding,
            badge: 'Wedding Registry',
            badgeIcon: Heart,
            theme: 'from-rose-600/30 to-amber-600/30',
            ctaText: 'Browse Wedding Gifts',
            price: 'Starting at $49',
            occasion: 'Just Married'
        },
        {
            id: 'thank-you',
            title: "Show your gratitude",
            subtitle: "Say Thanks in Style",
            message: "Express your appreciation with thoughtful gifts that say 'thank you' in the most beautiful way.",
            image: 'https://images.pexels.com/photos/3758105/pexels-photo-3758105.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.thankYou,
            badge: 'Thank You Gifts',
            badgeIcon: Gift,
            theme: 'from-teal-600/30 to-emerald-600/30',
            ctaText: 'Find Thank You Gifts',
            price: 'Starting at $15',
            occasion: 'Gratitude'
        },
        {
            id: 'just-because',
            title: "Surprise them for no reason",
            subtitle: "Just Because You Care",
            message: "Sometimes the best gifts need no occasion. Surprise someone special today.",
            image: 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.justBecause,
            badge: 'Just Because',
            badgeIcon: Sparkles,
            theme: 'from-orange-600/30 to-rose-600/30',
            ctaText: 'Shop Spontaneous Gifts',
            price: 'Starting at $19',
            occasion: 'Any Day'
        },
        {
            id: 'new-baby',
            title: "Welcome the little one",
            subtitle: "New Baby Joy",
            message: "Celebrate the arrival of a precious new life with thoughtful gifts for baby and parents.",
            image: 'https://images.pexels.com/photos/753639/pexels-photo-753639.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.newBaby,
            badge: 'New Baby',
            badgeIcon: Moon,
            theme: 'from-sky-600/30 to-blue-600/30',
            ctaText: 'Shop Baby Gifts',
            price: 'Starting at $29',
            occasion: 'New Arrival'
        },
        {
            id: 'get-well',
            title: "Send healing wishes",
            subtitle: "Get Well Soon",
            message: "Brighten their day and speed their recovery with thoughtful get-well gifts.",
            image: 'https://images.pexels.com/photos/4058344/pexels-photo-4058344.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.getWell,
            badge: 'Get Well',
            badgeIcon: Sun,
            theme: 'from-green-600/30 to-emerald-600/30',
            ctaText: 'Get Well Gifts',
            price: 'Starting at $24',
            occasion: 'Feel Better'
        },
        {
            id: 'congratulations',
            title: "Celebrate their achievement",
            subtitle: "Well Deserved Success",
            message: "Mark their accomplishment with gifts that say 'I'm proud of you' in the most meaningful way.",
            image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
            fallbackImage: fallbackImages.congratulations,
            badge: 'Congratulations',
            badgeIcon: Crown,
            theme: 'from-yellow-600/30 to-amber-600/30',
            ctaText: 'Celebrate Success',
            price: 'Starting at $34',
            occasion: 'Well Done'
        }
    ];

    // Use provided items or fallback to occasion slides
    const slides = items.length > 0 ? items.map(item => ({
        ...item,
        title: item.message || "Surprise your loved ones",
        subtitle: "Perfect Gift Awaits",
        message: item.description || "Find something special for every occasion",
        badgeIcon: Gift,
        theme: 'from-rose-600/30 to-amber-600/30',
        fallbackImage: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200'
    })) : occasionSlides;

    useEffect(() => {
        if (!slides.length) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % slides.length);
        }, 6000);
        return () => clearInterval(timer);
    }, [slides.length]);

    const handleImageError = (slideId) => {
        setImageErrors(prev => ({ ...prev, [slideId]: true }));
    };

    if (!slides.length) return null;

    const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);

    const currentSlide = slides[currentIndex];
    const BadgeIcon = currentSlide.badgeIcon || Gift;

    // Determine which image to use
    const imageSrc = imageErrors[currentSlide.id]
        ? currentSlide.fallbackImage
        : currentSlide.image;

    return (
        <div className="relative w-full h-[70vh] min-h-[600px] overflow-hidden rounded-3xl shadow-2xl group">
            {/* Single slide display - simplified approach */}
            <div className="absolute inset-0 transition-all duration-1000 ease-out">
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60 z-10"></div>

                {/* Image with error handling */}
                <img
                    key={currentSlide.id} // Use id as key instead of image URL
                    src={imageSrc}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover"
                    onError={() => handleImageError(currentSlide.id)}
                />

                {/* Animated gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-r ${currentSlide.theme} mix-blend-overlay z-20`}></div>

                {/* Content Container */}
                <div className="absolute inset-0 z-30 flex items-center">
                    <div className="container mx-auto px-8 md:px-16">
                        <div className="max-w-3xl">
                            {/* Badge with occasion */}
                            <div className="flex items-center gap-3 mb-6">
                                <div className="px-5 py-2.5 bg-white/10 backdrop-blur-md text-white rounded-full text-sm font-semibold shadow-lg flex items-center gap-2 border border-white/20">
                                    <BadgeIcon size={16} className="text-rose-300" />
                                    <span>{currentSlide.badge}</span>
                                </div>
                                {currentSlide.occasion && (
                                    <div className="px-5 py-2.5 bg-rose-500/30 backdrop-blur-md text-white rounded-full text-sm font-semibold shadow-lg flex items-center gap-2 border border-rose-300/30">
                                        <Calendar size={16} />
                                        <span>{currentSlide.occasion}</span>
                                    </div>
                                )}
                            </div>

                            {/* Main Message */}
                            <h1 className="text-5xl md:text-7xl font-bold text-white mb-3 drop-shadow-2xl leading-tight">
                                {currentSlide.title}
                            </h1>

                            {/* Subtitle */}
                            <p className="text-3xl md:text-4xl text-rose-200 mb-4 font-light drop-shadow-lg">
                                {currentSlide.subtitle}
                            </p>

                            {/* Message */}
                            <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl drop-shadow-lg leading-relaxed">
                                {currentSlide.message}
                            </p>

                            {/* CTA Buttons */}
                            <div className="flex flex-wrap items-center gap-4">
                                <button className="group bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 shadow-2xl flex items-center gap-2">
                                    <Gift size={20} className="group-hover:rotate-12 transition-transform" />
                                    {currentSlide.ctaText || 'Shop Now'}
                                </button>

                                <button className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-8 py-4 rounded-full font-semibold transition-all transform hover:scale-105 border border-white/30 flex items-center gap-2">
                                    <Heart size={20} />
                                    {currentSlide.price}
                                </button>
                            </div>

                            {/* Quick tips */}
                            <div className="flex flex-wrap gap-6 mt-8 text-white/80">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={16} className="text-rose-300" />
                                    <span className="text-sm">Free Gift Wrap</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Heart size={16} className="text-rose-300" />
                                    <span className="text-sm">Personalized Card</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Star size={16} className="text-rose-300" />
                                    <span className="text-sm">Express Delivery</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Buttons */}
            <button
                onClick={prevSlide}
                className="absolute left-6 top-1/2 -translate-y-1/2 z-40 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:scale-110 border border-white/20"
                aria-label="Previous slide"
            >
                <ChevronLeft size={24} />
            </button>
            <button
                onClick={nextSlide}
                className="absolute right-6 top-1/2 -translate-y-1/2 z-40 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all hover:scale-110 border border-white/20"
                aria-label="Next slide"
            >
                <ChevronRight size={24} />
            </button>

            {/* Enhanced Indicators with occasion names */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3">
                {slides.map((slide, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrentIndex(idx)}
                        className="group relative"
                        aria-label={`Go to ${slide.badge}`}
                    >
                        <div
                            className={`transition-all duration-500 rounded-full ${currentIndex === idx
                                    ? "w-16 h-2 bg-gradient-to-r from-rose-400 to-amber-400 shadow-lg"
                                    : "w-2 h-2 bg-white/50 hover:bg-white/80"
                                }`}
                        />
                        {currentIndex === idx && (
                            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-white/80 whitespace-nowrap font-medium">
                                {slide.badge}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-40">
                <div
                    className="h-full bg-gradient-to-r from-rose-400 to-amber-400 transition-all duration-500"
                    style={{ width: `${((currentIndex + 1) / slides.length) * 100}%` }}
                />
            </div>
        </div>
    );
};

export default HeroSlider;