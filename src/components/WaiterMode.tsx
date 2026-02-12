import React, { useState } from 'react';
import { useVoiceAgent } from '../hooks/useVoiceAgent';
import { Mic, MicOff, Check, X, Plus, AlertCircle, ShoppingCart } from 'lucide-react';
import { useDB } from '../db/provider';
import { v4 as uuidv4 } from 'uuid';

export const WaiterMode: React.FC = () => {
    const { status, message, results, startRecording, stopRecording } = useVoiceAgent();
    const [items, setItems] = useState<any[]>([]);
    const db = useDB();

    // Update items when AI results come in
    React.useEffect(() => {
        if (results.length > 0) {
            setItems(results);
        }
    }, [results]);

    const handleSave = async () => {
        if (items.length === 0) return;

        try {
            const transaction = {
                id: uuidv4(),
                items: items.filter(i => !i.unknown && i.type !== 'expense'),
                total: items.reduce((sum, i) => sum + (i.subtotal || 0), 0),
                type: 'sale',
                timestamp: Date.now(),
            };

            await db.transactions.insert(transaction);
            setItems([]);
            alert('Transaction saved!');
        } catch (e) {
            console.error(e);
            alert('Failed to save transaction');
        }
    };

    const removeItem = (index: number) => {
        setItems(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="waiter-mode animate-fade-in">
            <header className="page-header">
                <h1>New Order</h1>
                <p>Speak to add items</p>
            </header>

            <div className="voice-control">
                <button
                    className={`mic-button ${status === 'recording' ? 'recording' : ''}`}
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onTouchStart={startRecording}
                    onTouchEnd={stopRecording}
                >
                    {status === 'recording' ? <MicOff size={32} /> : <Mic size={32} />}
                </button>
                <div className="status-indicator">
                    <span className={`dot ${status}`}></span>
                    <p>{message || 'Press and hold to speak'}</p>
                </div>
            </div>

            <div className="order-items glass">
                <div className="items-header">
                    <ShoppingCart size={20} />
                    <h2>Order Details</h2>
                </div>

                {items.length === 0 ? (
                    <div className="empty-state">
                        <p>No items yet. Try saying "Two teas and one biryani"</p>
                    </div>
                ) : (
                    <ul className="item-list">
                        {items.map((item, idx) => (
                            <li key={idx} className={`item-row ${item.unknown ? 'warning' : ''}`}>
                                <div className="item-info">
                                    <span className="qty">{item.qty}x</span>
                                    <span className="name">{item.name}</span>
                                    {item.unknown && <AlertCircle size={14} className="unknown-icon" title="Item not found in menu" />}
                                </div>
                                <div className="item-price">
                                    <span>₹{item.subtotal || 0}</span>
                                    <button onClick={() => removeItem(idx)} className="btn-icon">
                                        <X size={16} />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {items.length > 0 && (
                    <div className="order-footer">
                        <div className="total-row">
                            <span>Grand Total</span>
                            <span>₹{items.reduce((sum, i) => sum + (i.subtotal || 0), 0)}</span>
                        </div>
                        <div className="action-buttons">
                            <button
                                className="btn-secondary"
                                onClick={() => setItems([])}
                            >
                                Clear
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleSave}
                                disabled={items.some(i => i.unknown)}
                            >
                                <Check size={20} />
                                Confirm Order
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
