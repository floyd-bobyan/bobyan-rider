"use client";

import { useEffect, useState } from "react";
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

import styles from "./styles.module.scss";

const ProgressBar = ({ label, min, max, value }) => {
  const [review, setReview] = useState("");
  const [valueBarPercent, setValueBarPercent] = useState({
    min: "0%",
    value: "0%",
  });

  useEffect(() => {
    if (value <= min) {
      setReview("DANGER");
    } else if (value > min && value < max) {
      setReview("AVERAGE");
    } else {
      setReview("GOOD");
    }

    const valuePercent = Math.max(0, Math.min((value * 100) / max, 100));
    const minPercent = Math.max(0, Math.min((min * 100) / max, 100));

    setValueBarPercent({ min: minPercent, value: valuePercent });
  }, [min, value, max]);

  return (
    <div className={styles["progress-bar-container"]}>
      <div className={styles["progress-bar-top-contents"]}>
        <div className={styles["label"]}>{label || "-"}</div>
        <div className={styles["value"]}>{value || "-"}</div>
      </div>
      <div className={styles["progress-bar-chart"]}>
        <div className={styles["base-bar"]} />
        <div
          className={styles["min-bar"]}
          style={{ width: `${valueBarPercent?.min}%` }}
        />
        <div
          className={`${styles["value-bar"]} ${styles[review]}`}
          style={{ width: `${valueBarPercent?.value}%` }}
        />

        <div
          className={styles["icons-wrapper"]}
          style={{ left: `${valueBarPercent?.value}%` }}
        >
          {valueBarPercent?.value < 100 ? (
            <FaExclamationCircle className={`${styles["icon"]} ${styles[review]}`} />
          ) : (
            <FaCheckCircle className={`${styles["icon"]} ${styles[review]}`} />
          )}
        </div>
      </div>
      <div className={styles["progress-bar-values"]}>
        <div className={styles["min-bar"]}>0</div>
        <div className={styles["max-bar"]}>{max || "-"}</div>
      </div>
    </div>
  );
};

export default ProgressBar;
