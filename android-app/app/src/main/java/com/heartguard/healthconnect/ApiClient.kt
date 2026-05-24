package com.heartguard.healthconnect

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Response
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.Header
import retrofit2.http.POST
import java.util.concurrent.TimeUnit

data class HealthConnectSyncRequest(
    val heartRate: Int?,
    val steps: Int?,
    val sleepHours: Double?,
    val spo2: Double?,
    val hrv: Double?
)

data class SyncResponse(
    val success: Boolean,
    val message: String,
    val readingId: String?
)

interface HeartGuardApi {
    @POST("/api/health/sync-healthconnect")
    suspend fun syncHealthConnect(
        @Header("Authorization") token: String,
        @Body data: HealthConnectSyncRequest
    ): Response<SyncResponse>
}

class ApiClient {
    // TODO: Replace with your actual backend URL
    // For local testing: use your computer's IP address (not localhost)
    // Example: "http://192.168.1.100:4000"
    private val baseUrl = "http://10.97.34.12:4000"

    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BODY
    }

    private val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(loggingInterceptor)
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(30, TimeUnit.SECONDS)
        .build()

    private val retrofit = Retrofit.Builder()
        .baseUrl(baseUrl)
        .client(okHttpClient)
        .addConverterFactory(GsonConverterFactory.create())
        .build()

    private val api = retrofit.create(HeartGuardApi::class.java)

    suspend fun syncHealthData(healthData: HealthData): Response<SyncResponse> {
        // TODO: Store JWT token securely (SharedPreferences/DataStore)
        // For now, you need to login via web and copy the token here
        val token = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIzOWU1NjMyNi03MWYwLTQyMWUtOGYyYS0wOGVlNDAxZDZkZDkiLCJlbWFpbCI6InBtYW51NjU2M0BnbWFpbC5jb20iLCJpYXQiOjE3Nzg2Njk2NDgsImV4cCI6MTc3OTI3NDQ0OH0.RD0Q0VfC7t2c50_FC1HdbL5lwEe36cPX7zvICZEtJ1Q"
        
        val request = HealthConnectSyncRequest(
            heartRate = healthData.heartRate,
            steps = healthData.steps,
            sleepHours = healthData.sleepHours,
            spo2 = healthData.spo2,
            hrv = healthData.hrv
        )

        return api.syncHealthConnect(token, request)
    }
}
