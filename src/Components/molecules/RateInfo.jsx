// src/components/molecules/RateInfo.jsx
import React from 'react';
import PropTypes from 'prop-types';
import Typography from '../atoms/Typography';

const RateInfo = ({ fromCurrency, toCurrency, rate, className }) => {
  return (
    <div className={`${className}`}>
      <Typography variant="caption" color="muted" className="mb-1">
        Rate
      </Typography>
      <Typography variant="caption">
        1 {fromCurrency} = {rate} {toCurrency}
      </Typography>
      <Typography variant="caption">
        1 {toCurrency} = {
          rate > 0
            ? parseFloat((1 / rate).toFixed(6))
            : "0"
        } {fromCurrency}
      </Typography>
    </div>
  );
};

RateInfo.propTypes = {
  fromCurrency: PropTypes.string.isRequired,
  toCurrency: PropTypes.string.isRequired,
  rate: PropTypes.number.isRequired,
  className: PropTypes.string,
};

RateInfo.defaultProps = {
  className: '',
};

export default RateInfo;
