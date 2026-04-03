import React from 'react';
import { Link } from 'react-router-dom';
import './CampaignCard.css'; 

const CampaignCard = ({ campaign, imageMap }) => { 
    // 💡 FIX: Map the API fields (currentAmount, shortDescription) to the 
    // component's expected variables (raised, description) using aliasing.
    const { 
        _id, 
        currentAmount: rawRaised,       // Mapped: campaign.currentAmount -> rawRaised
        goal: rawGoal,                  // Mapped: campaign.goal -> rawGoal (no change)
        category, 
        title, 
        shortDescription: description   // Mapped: campaign.shortDescription -> description
    } = campaign;

    // The rest of the logic remains the same, using the aliased variables:
    const raised = Number(rawRaised) || 0;
    const goal = Number(rawGoal) > 0 ? Number(rawGoal) : 1; 
    const percentage = Math.round((raised / goal) * 100);
    const categoryClass = (category && category.toLowerCase()) || 'default';
    const formatCurrency = (amount) => `$${amount.toLocaleString()}`;

    // *** CRITICAL CHANGE: Determine image source using the map and category ***
    const imageSource = campaign.image || imageMap[category] || null; // Added campaign.image as primary source

    return (
        <div className="campaign-card" role="article" aria-labelledby={`campaign-title-${_id}`}>
            
            {/* Link to the campaign detail page */}
            <Link to={`/campaigns/${_id}`} className="campaign-link-wrapper">
                <div className="campaign-image-container">
                    {/* *** RENDER THE IMAGE *** */}
                    {imageSource ? (
                        <img 
                            src={imageSource} 
                            alt={`Image for campaign: ${title}`} 
                            loading="lazy"
                        />
                    ) : (
                        // Optional: Show a fallback div or icon if no image is mapped
                        <div className="image-placeholder">No Image Available</div>
                    )}
                    
                    <span className={`campaign-category ${categoryClass}`}>{category || 'General'}</span>
                </div>

                <div className="campaign-info">
                    <h3 id={`campaign-title-${_id}`}>{title}</h3>
                    <p>{description}</p> {/* Now correctly uses shortDescription */}
                    
                    <div className="funding-status">
                        <span className="raised-amount">
                            Raised **{formatCurrency(raised)}** of **{formatCurrency(goal)}** {/* Now correctly uses currentAmount */}
                        </span>
                        
                        <span className="percentage">{percentage}% funded</span>

                        <div 
                            className="progress-bar-bg"
                            role="progressbar" 
                            aria-valuenow={percentage} 
                            aria-valuemin="0" 
                            aria-valuemax="100" 
                            aria-label={`Funding progress for ${title}`}
                        >
                            <div 
                                className="progress-bar" 
                                style={{ width: `${percentage}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </Link>
            
            <div className="campaign-card-footer">
                <Link to={`/donate/${_id}`} className="btn-primary donate-link">
                    Donate Now 
                </Link>
            </div>
        </div>
    );
};

export default CampaignCard;