import { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { withAuth } from '../utils/withAuth';

const mockFeedbacks = [
  {
    id: 1,
    name: 'John Doe',
    rating: 5,
    comment: 'Excellent service and very professional staff. The reports were delivered on time and the online portal is very user-friendly.',
    date: '2025-08-28',
    status: 'approved'
  },
  {
    id: 2,
    name: 'Jane Smith',
    rating: 4,
    comment: 'Good experience overall. The facility is clean and well-maintained. Would recommend to others.',
    date: '2025-08-25',
    status: 'approved'
  }
];

function FeedbackPage() {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // TODO: API call to submit feedback
    setTimeout(() => {
      setIsSubmitting(false);
      setComment('');
      alert('Thank you for your feedback!');
    }, 1000);
  };

  return (
    <DashboardLayout>
      <div className="feedback-page app-fade-in">
        <header className="metal-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '2rem',
            background: 'linear-gradient(135deg, #fff, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0
          }}>
            Feedback & Testimonials
          </h1>
          <p style={{ color: 'var(--metal-text-secondary)', marginTop: '0.5rem' }}>
            Share your experience and read what others have to say
          </p>
        </header>

        {/* Submit Feedback Form */}
        <div className="metal-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ margin: '0 0 1.5rem' }}>Submit Your Feedback</h2>
          <form onSubmit={handleSubmit}>
            <div className="rating-input">
              <label className="metal-label">Rating</label>
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-button ${star <= rating ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="comment-input">
              <label className="metal-label">Your Comment</label>
              <textarea
                className="metal-input"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us about your experience..."
                rows={4}
                required
              />
            </div>

            <button
              type="submit"
              className="metal-button primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>

        {/* Testimonials List */}
        <div className="testimonials-grid">
          {mockFeedbacks.map(feedback => (
            <div key={feedback.id} className="testimonial-card metal-card">
              <div className="testimonial-header">
                <div className="user-info">
                  <div className="user-avatar">
                    {feedback.name[0]}
                  </div>
                  <div className="user-details">
                    <h3>{feedback.name}</h3>
                    <span className="feedback-date">
                      {new Date(feedback.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="rating-display">
                  {Array.from({ length: feedback.rating }).map((_, i) => (
                    <span key={i} className="star">★</span>
                  ))}
                </div>
              </div>

              <p className="testimonial-comment">
                {feedback.comment}
              </p>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .rating-input {
          margin-bottom: 1.5rem;
        }

        .star-rating {
          display: flex;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .star-button {
          background: none;
          border: none;
          font-size: 1.5rem;
          color: var(--metal-text-secondary);
          cursor: pointer;
          padding: 0.25rem;
          transition: color 0.2s ease;
        }

        .star-button.active {
          color: #ffd700;
        }

        .comment-input {
          margin-bottom: 1.5rem;
        }

        .testimonials-grid {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        }

        .testimonial-card {
          padding: 1.5rem;
        }

        .testimonial-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .user-info {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          background: var(--metal-primary);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          font-weight: 500;
        }

        .user-details h3 {
          margin: 0;
          font-size: 1rem;
        }

        .feedback-date {
          font-size: 0.875rem;
          color: var(--metal-text-secondary);
        }

        .rating-display {
          color: #ffd700;
          font-size: 1.25rem;
          letter-spacing: 0.1em;
        }

        .testimonial-comment {
          color: var(--metal-text-secondary);
          line-height: 1.5;
          margin: 0;
        }
      `}</style>
    </DashboardLayout>
  );
}

export default withAuth(FeedbackPage);
