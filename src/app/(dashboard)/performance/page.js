"use client";

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import { FaCar, FaExclamationCircle } from "react-icons/fa";
import { LuBike } from "react-icons/lu";
import { SlLocationPin } from "react-icons/sl";

import styles from "./styles.module.scss";
import BobyanLoader from "../../components/loader/index";
import { fetchPerformance } from "../../../lib/slices/performance";
import ProgressBar from "../../../app/components/progress-bar";
import { riderReport } from "../../../helpers/performance-suggestions";
import { Progress } from "antd";

const targets = {
  "Car - Visa": { max: 430, min: 350 },
  "Car - V3": { max: 450, min: 350 },
  "Car - Tr": { max: 450, min: 350 },
  "Bike -Tr": { max: 400, min: 350 },
  "Bike - Visa": { max: 400, min: 350 },
};

export function cleanOrders(value) {
  const text = String(value ?? "").trim();
  return /^(\d{1,3}|off)$/i.test(text) ? text.toUpperCase() : "NA";
}

const PerformanceMain = () => {
  const [riderDetails, setRiderDetails] = useState([]);
  const [pageLoader, setPageLoader] = useState(true);
  const [riderOrders, setRiderOrders] = useState([]);
  const [riderPerformance, setRiderPerformance] = useState({});
  const [dayOffs, setDayOffs] = useState({ pending: 0, taken: 4 });

  const dispatch = useDispatch();
  const {
    loading: performanceLoading,
    data: performanceData,
    error,
  } = useSelector((state) => state.performance);

  useEffect(() => {
    const storedRiderDetails = JSON.parse(
      sessionStorage.getItem("rider") || "",
    );

    if (storedRiderDetails?.id) {
      setRiderDetails(storedRiderDetails);
      dispatch(
        fetchPerformance({
          riderId: storedRiderDetails.id,
          sheet: "BO Group - 12",
        }),
      );
    }
  }, []);

  useEffect(() => {
    if (performanceData?.id) {
      const riderTargets = targets[performanceData?.fleet];
      const review = riderReport({
        min: riderTargets?.min,
        target: riderTargets?.max,
        total: performanceData?.total,
      });

      const maxDayOffs = 4;
      const countedOffs =
        performanceData?.days?.filter(
          (day) => day.orders?.toString().toUpperCase() === "OFF",
        ).length || 0;

      setDayOffs({
        pending: Math.max(0, maxDayOffs - countedOffs),
        taken: countedOffs,
      });

      setRiderOrders(performanceData?.days || []);
      setRiderPerformance({ ...riderTargets, ...review });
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
          {/* Name - Card */}
          <div className={styles["rider-details-section"]}>
            <div className={styles["name-id"]}>
              <div className={styles["fleet-icon"]}>
                {[riderDetails?.vehicle]?.includes("Bike") ? (
                  <LuBike />
                ) : (
                  <FaCar />
                )}
              </div>
              {performanceData?.name || riderDetails?.name || ""} |{" "}
              {riderDetails?.id || ""}
            </div>
            <div className={styles["name-id"]}>
              <SlLocationPin className={styles["fleet-icon"]} />{" "}
              {performanceData?.zone || "-"}
            </div>
            <div className={styles["total"]}>
              <span className={styles["label"]}>Total: </span>
              {performanceData?.total} Orders
            </div>
          </div>

          {/* Performance Card */}
          <div className={styles["rider-performance-chart"]}>
            <ProgressBar
              label="My Progress"
              min={riderPerformance?.min || 0}
              max={riderPerformance?.max || 400}
              value={performanceData?.total || 0}
            />

            <div className={styles["my-target"]}>
              My Target :{" "}
              <span className={styles["highlight"]}>
                {riderPerformance?.max || 0}
              </span>
            </div>

            <div className={styles["performance-gauge-container"]}>
              {/* Target */}
              <div className={styles["performance-gauge-item"]}>
                <div className={styles["performance-gauge-item-left"]}>
                  <Progress
                    type="circle"
                    railColor="#D4D4D4"
                    size="small"
                    strokeColor="#614C88"
                    percent={Math.round(
                      (performanceData?.total / riderPerformance?.max) * 100,
                    )}
                  />
                  <div className={styles["lable"]}>Target Orders</div>
                </div>
                <div className={styles["performance-gauge-item-right"]}>
                  <div className={styles["pending-description"]}>
                    <span className={styles["description-label"]}>
                      Pending:
                    </span>
                    {riderPerformance?.target?.pending} Orders
                  </div>
                  <div className={styles["pending-description"]}>
                    <span className={styles["description-label"]}>
                      Required:
                    </span>
                    {riderPerformance?.target?.perDay}/day
                  </div>
                </div>
              </div>

              {/* Minimum */}
              {riderPerformance?.minimum?.perDay > 10 && (
                <div className={styles["performance-gauge-item"]}>
                  <div className={styles["performance-gauge-item-left"]}>
                    <Progress
                      type="circle"
                      railColor="#D4D4D4"
                      size="small"
                      strokeColor="#614C88"
                      percent={Math.round(
                        (performanceData?.total / riderPerformance?.min) * 100,
                      )}
                    />
                    <div className={styles["lable"]}>Minimum Orders</div>
                  </div>
                  <div className={styles["performance-gauge-item-right"]}>
                    <div className={styles["pending-description"]}>
                      <span className={styles["description-label"]}>
                        Pending:
                      </span>
                      {riderPerformance?.minimum?.pending} Orders
                    </div>
                    <div className={styles["pending-description"]}>
                      <span className={styles["description-label"]}>
                        Required:
                      </span>
                      {riderPerformance?.minimum?.perDay}/day
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p
              className={styles["performance-review"]}
              style={{ whiteSpace: "pre-line" }}
            >
              {riderPerformance?.message || "-"}
            </p>
          </div>

          {/* Day OFFs */}
          <div className={styles["day-off-container"]}>
            <FaExclamationCircle className={styles["warning-icon"]} />
            <div className={styles["day-off-details"]}>
              <div className={styles["day-off-text-highlight"]}>
                {dayOffs?.pending} Leaves Pending
              </div>
              <div className={styles["day-off-text"]}>
                You've taken {dayOffs?.taken} Day-OFFs.
              </div>
              <div className={styles["day-off-text-warning"]}>
                {dayOffs?.taken >= 4 && "NO MORE DAY-OFFs !!!"}
              </div>
            </div>
          </div>

          {/* Calender */}
          <div className={styles["daily-orders-section"]}>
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
                        {cleanOrders(day?.orders || "0")}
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
