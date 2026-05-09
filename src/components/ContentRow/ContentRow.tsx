import './ContentRow.css'

interface Card {
  id: string
  title: string
  image: string
  badge?: string
}

interface ContentRowProps {
  title: string
  cards: Card[]
  onCardClick: (index: number) => void
}

export default function ContentRow({ title, cards, onCardClick }: ContentRowProps) {
  return (
    <section className="row">
      <h2 className="row-title">{title}</h2>
      <div className="row-track">
        {cards.map((card, i) => (
          <div key={card.id} className="card" onClick={() => onCardClick(i)}>
            <div className="card-img-wrap">
              <img
                className="card-img"
                src={card.image}
                alt={card.title}
                onError={e => { e.currentTarget.style.opacity = '0' }}
              />
              {card.badge && <span className="card-badge">{card.badge}</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
