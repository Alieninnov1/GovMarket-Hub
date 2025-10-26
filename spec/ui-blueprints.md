# UI Blueprints

## Market Square Interface

### Layout Structure
```
┌─────────────────────────────────────────────────────────────┐
│  Header: Logo | Search | Notifications | Profile          │
├─────────────────────────────────────────────────────────────┤
│  Navigation: Markets | Proposals | Resources | Analytics   │
├─────────────────────────────────────────────────────────────┤
│  Main Content Area                                         │
│  ┌─────────────────┬─────────────────┬─────────────────┐   │
│  │   Active        │   Featured      │   Trending      │   │
│  │   Markets       │   Proposals     │   Topics        │   │
│  │                 │                 │                 │   │
│  │  [Market Card]  │  [Proposal Card]│  [Topic Tag]    │   │
│  │  [Market Card]  │  [Proposal Card]│  [Topic Tag]    │   │
│  │  [Market Card]  │  [Proposal Card]│  [Topic Tag]    │   │
│  └─────────────────┴─────────────────┴─────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  Footer: Links | Legal | Social | Support                  │
└─────────────────────────────────────────────────────────────┘
```

### Market Card Component
```typescript
interface MarketCardProps {
  market: Market;
  onJoin: (marketId: string) => void;
  onView: (marketId: string) => void;
}

const MarketCard: React.FC<MarketCardProps> = ({ market, onJoin, onView }) => (
  <div className="market-card">
    <div className="market-header">
      <h3>{market.name}</h3>
      <span className={`status ${market.status}`}>{market.status}</span>
    </div>
    <div className="market-details">
      <p>{market.description}</p>
      <div className="market-stats">
        <span>Participants: {market.participants.length}</span>
        <span>Proposals: {market.proposals.length}</span>
        <span>Funding: {market.config.totalFunding} ETH</span>
      </div>
    </div>
    <div className="market-actions">
      <button onClick={() => onView(market.id)}>View Details</button>
      <button onClick={() => onJoin(market.id)}>Join Market</button>
    </div>
  </div>
);
```

## Credit Exchanger Interface

### Layout Structure
```
┌─────────────────────────────────────────────────────────────┐
│  Credit Exchanger Dashboard                                │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┬─────────────────┬─────────────────┐   │
│  │   My Credits    │   Available     │   Exchange      │   │
│  │   Balance       │   Resources     │   History       │   │
│  │                 │                 │                 │   │
│  │  [Credit Card]  │  [Resource List]│  [Transaction   │   │
│  │  [Credit Card]  │  [Resource List]│   History]      │   │
│  │  [Credit Card]  │  [Resource List]│  [Transaction   │   │
│  │                 │                 │   History]      │   │
│  └─────────────────┴─────────────────┴─────────────────┘   │
├─────────────────────────────────────────────────────────────┤
│  Exchange Form: [From] [To] [Amount] [Execute]             │
└─────────────────────────────────────────────────────────────┘
```

### Credit Exchange Component
```typescript
interface CreditExchangeProps {
  userCredits: CreditBalance[];
  availableResources: Resource[];
  onExchange: (exchange: CreditExchange) => void;
}

const CreditExchange: React.FC<CreditExchangeProps> = ({ 
  userCredits, 
  availableResources, 
  onExchange 
}) => {
  const [fromCredit, setFromCredit] = useState<string>('');
  const [toResource, setToResource] = useState<string>('');
  const [amount, setAmount] = useState<number>(0);

  const handleExchange = () => {
    onExchange({
      fromCredit,
      toResource,
      amount,
      timestamp: new Date()
    });
  };

  return (
    <div className="credit-exchange">
      <div className="exchange-form">
        <select value={fromCredit} onChange={(e) => setFromCredit(e.target.value)}>
          <option value="">Select Credit Type</option>
          {userCredits.map(credit => (
            <option key={credit.type} value={credit.type}>
              {credit.type} ({credit.balance})
            </option>
          ))}
        </select>
        
        <select value={toResource} onChange={(e) => setToResource(e.target.value)}>
          <option value="">Select Resource</option>
          {availableResources.map(resource => (
            <option key={resource.id} value={resource.id}>
              {resource.title} ({resource.value.amount} {resource.value.currency})
            </option>
          ))}
        </select>
        
        <input 
          type="number" 
          value={amount} 
          onChange={(e) => setAmount(Number(e.target.value))}
          placeholder="Amount"
        />
        
        <button onClick={handleExchange}>Execute Exchange</button>
      </div>
    </div>
  );
};
```
