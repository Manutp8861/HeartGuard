package com.heartguard.healthconnect

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class HealthSyncWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        try {
            val healthConnectManager = HealthConnectManager(applicationContext)
            val apiClient = ApiClient()

            // Check if permissions are granted
            val hasPermissions = healthConnectManager.requestPermissions()
            if (!hasPermissions) {
                return@withContext Result.failure()
            }

            // Read health data
            val healthData = healthConnectManager.readHealthData()

            // Sync to backend
            val response = apiClient.syncHealthData(healthData)

            if (response.isSuccessful) {
                println("✓ Background sync successful")
                Result.success()
            } else {
                println("✗ Background sync failed: ${response.code()}")
                Result.retry()
            }
        } catch (e: Exception) {
            println("✗ Background sync error: ${e.message}")
            Result.retry()
        }
    }
}
