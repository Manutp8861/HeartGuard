package com.heartguard.healthconnect

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.*
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.Instant
import java.time.temporal.ChronoUnit

data class HealthData(
    val heartRate: Int?,
    val steps: Int?,
    val sleepHours: Double?,
    val spo2: Double?,
    val hrv: Double?
)

class HealthConnectManager(private val context: Context) {
    
    private val healthConnectClient by lazy {
        HealthConnectClient.getOrCreate(context)
    }

    val permissions = setOf(
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(OxygenSaturationRecord::class),
        HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class)
    )

    suspend fun checkPermissions(): Boolean {
        val granted = healthConnectClient.permissionController.getGrantedPermissions()
        return granted.containsAll(permissions)
    }

    suspend fun requestPermissions(): Boolean {
        val granted = healthConnectClient.permissionController.getGrantedPermissions()
        return granted.containsAll(permissions)
    }

    suspend fun readHealthData(): HealthData {
        val endTime = Instant.now()
        val startTime = endTime.minus(24, ChronoUnit.HOURS)
        val timeRange = TimeRangeFilter.between(startTime, endTime)

        // Read heart rate
        val heartRateRecords = healthConnectClient.readRecords(
            ReadRecordsRequest(
                recordType = HeartRateRecord::class,
                timeRangeFilter = timeRange
            )
        )
        val avgHeartRate = heartRateRecords.records
            .flatMap { it.samples }
            .map { it.beatsPerMinute }
            .average()
            .takeIf { !it.isNaN() }
            ?.toInt()

        // Read steps
        val stepsRecords = healthConnectClient.readRecords(
            ReadRecordsRequest(
                recordType = StepsRecord::class,
                timeRangeFilter = timeRange
            )
        )
        val totalSteps = stepsRecords.records.sumOf { it.count.toInt() }

        // Read sleep
        val sleepRecords = healthConnectClient.readRecords(
            ReadRecordsRequest(
                recordType = SleepSessionRecord::class,
                timeRangeFilter = timeRange
            )
        )
        val sleepHours = sleepRecords.records
            .sumOf { 
                java.time.Duration.between(it.startTime, it.endTime).toMinutes() 
            }
            .toDouble() / 60.0

        // Read SpO2
        val spo2Records = healthConnectClient.readRecords(
            ReadRecordsRequest(
                recordType = OxygenSaturationRecord::class,
                timeRangeFilter = timeRange
            )
        )
        val avgSpo2 = spo2Records.records
            .map { it.percentage.value }
            .average()
            .takeIf { !it.isNaN() }

        // Read HRV
        val hrvRecords = healthConnectClient.readRecords(
            ReadRecordsRequest(
                recordType = HeartRateVariabilityRmssdRecord::class,
                timeRangeFilter = timeRange
            )
        )
        val avgHrv = hrvRecords.records
            .map { it.heartRateVariabilityMillis }
            .average()
            .takeIf { !it.isNaN() }

        return HealthData(
            heartRate = avgHeartRate,
            steps = if (totalSteps > 0) totalSteps else null,
            sleepHours = if (sleepHours > 0) sleepHours else null,
            spo2 = avgSpo2,
            hrv = avgHrv
        )
    }
}
