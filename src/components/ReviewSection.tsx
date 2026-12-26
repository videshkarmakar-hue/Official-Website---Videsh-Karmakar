import {Star} from 'lucide-react';
import React from 'react';

interface Review {
  id: string;
  author: string;
  role: string;
  rating: number;
  title: string;
  content: string;
  date: string;
}

interface ReviewSectionProps {
  reviews: Review[];
}

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-01',
    author: 'John Doe',
    role: 'Music Producer',
    rating: 5,
    title: 'Exceptional Music Production',
    content:
      'Videsh Karmakar delivered outstanding music production work that exceeded my expectations. The tracks have great energy and professional polish.',
    date: 'March 2024',
  },
  {
    id: 'rev-02',
    author: 'Sarah Chen',
    role: 'Developer',
    rating: 5,
    title: 'Great App Development',
    content:
      'Working with Videsh on the Loop app was a pleasure. He delivered on time, communicated clearly, and created a beautiful, lightweight Android application.',
    date: 'February 2024',
  },
  {
    id: 'rev-03',
    author: 'Mike Roberts',
    role: 'Event Organizer',
    rating: 5,
    title: 'Futuristic Sound Design',
    content:
      'The sound design for our event was incredible. Videsh understood our vision perfectly and delivered cinematic EDM tracks that kept the crowd engaged.',
    date: 'January 2024',
  },
];

export const ReviewSection: React.FC<ReviewSectionProps> = ({
  reviews = DEFAULT_REVIEWS,
}) => {
  return (
    <section
      id="reviews"
      className="py-16 md:py-22 border-t border-[rgba(255,255,255,0.14)]"
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Section Header */}
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-[#F2F2F2] mb-3">
              05. Client Reviews
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-[#F2F2F2]">
              What People Say
            </h2>
            <p className="mt-2 text-sm text-[#F2F2F2] max-w-2xl">
              Feedback from clients and collaborators who've worked with Videsh Karmakar.
            </p>
          </div>

          {/* Reviews Grid */}
          <div className="lg:col-span-6">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="surface-panel-interactive rounded-2xl p-6 flex flex-col justify-between min-h-[320px]"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-[#F2F2F2]">
                        {review.author}
                      </span>
                      <span className="text-xs text-[#F2F2F2]/50">{review.role}</span>
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: review.rating }, (_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current text-[#F2F2F2]" aria-hidden="true" />
                      ))}
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-medium text-[#F2F2F2] mb-2">
                    {review.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#A8A8A8] mb-6">
                    {review.content}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#F2F2F2]">
                      {review.date}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewSection;
export { DEFAULT_REVIEWS };