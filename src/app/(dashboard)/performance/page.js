"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import styles from "./styles.module.scss";
import { fetchPerformance } from "../../../lib/slices/performance";
import BobyanLoader from "../../components/loader/index";

const PerformanceMain = () => {
  const [pageLoader, setPageLoader] = useState(true);
  const [riderOrders, setRiderOrders] = useState([]);
  const [review, setReview] = useState(null);

  const dispatch = useDispatch();
  const {
    loading: performanceLoading,
    data: performanceData,
    error,
  } = useSelector((state) => state.performance);

  useEffect(() => {
    dispatch(fetchPerformance({ riderId: "1615310", sheet: "BO Group - 12" }));
  }, []);

  useEffect(() => {
    if (performanceData?.id) {
      setRiderOrders(performanceData?.days || []);
    } else {
      setRiderOrders([]);
    }

    setPageLoader(performanceLoading);
  }, [performanceLoading, performanceData]);

  return (
    <div className={styles["performance-page-main"]}>
      <div className={styles["page-header"]}>My Performance</div>
      {pageLoader ? (
        <div className={styles["details-loader"]}>
          <BobyanLoader text="Loading your performance..." />
        </div>
      ) : (
        <>
          <div className={styles["stats-section"]}>
            <div className={styles["total-section"]}>
              <div className={styles["text"]}>{performanceData?.total}</div>
              <div className={styles["label"]}>Total Orders</div>
            </div>
          </div>
          <div className={styles["details-section"]}>
            <div className={styles["title"]}>My Daily orders</div>
            {riderOrders?.length > 0 ? (
              <div className={styles["calender-wrapper"]}>
                {riderOrders?.map((day, index) => {
                  return (
                    <div className={styles["calender-card"]} key={index}>
                      <span className={styles["calender-date"]}>
                        {day?.date ? Number(day.date.slice(-2)) : "-"}
                      </span>
                      <span className={styles["calender-order"]}>
                        {day?.orders}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <>"No details available"</>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default PerformanceMain;
