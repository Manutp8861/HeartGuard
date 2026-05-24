package com.heartguard.healthconnect

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.lifecycle.lifecycleScope
import androidx.work.*
import kotlinx.coroutines.launch
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {
    private lateinit var healthConnectManager: HealthConnectManager
    private lateinit var apiClient: ApiClient
    
    private val requestPermissions = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        // After permissions granted, automatically start sync
        lifecycleScope.launch {
            if (healthConnectManager.checkPermissions()) {
                schedulePeriodicSync()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        healthConnectManager = HealthConnectManager(this)
        apiClient = ApiClient()

        // Auto-start sync if permissions are already granted
        lifecycleScope.launch {
            if (healthConnectManager.checkPermissions()) {
                schedulePeriodicSync()
            }
        }

        setContent {
            HeartGuardTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    MainScreen(
                        healthConnectManager = healthConnectManager,
                        apiClient = apiClient,
                        onScheduleSync = { schedulePeriodicSync() },
                        onRequestPermissions = { launchPermissionRequest() }
                    )
                }
            }
        }
    }
    
    private fun launchPermissionRequest() {
        lifecycleScope.launch {
            try {
                val healthConnectClient = HealthConnectClient.getOrCreate(this@MainActivity)
                val intent = PermissionController.createRequestPermissionResultContract()
                    .createIntent(
                        this@MainActivity,
                        healthConnectManager.permissions
                    )
                requestPermissions.launch(intent)
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private fun schedulePeriodicSync() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val syncRequest = PeriodicWorkRequestBuilder<HealthSyncWorker>(15, TimeUnit.MINUTES)
            .setConstraints(constraints)
            .build()

        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "health_sync",
            ExistingPeriodicWorkPolicy.KEEP,
            syncRequest
        )
    }
}

@Composable
fun MainScreen(
    healthConnectManager: HealthConnectManager,
    apiClient: ApiClient,
    onScheduleSync: () -> Unit,
    onRequestPermissions: () -> Unit
) {
    var permissionsGranted by remember { mutableStateOf(false) }
    var syncStatus by remember { mutableStateOf("Checking permissions...") }
    var isLoading by remember { mutableStateOf(false) }
    var lastSyncData by remember { mutableStateOf<HealthData?>(null) }

    val scope = rememberCoroutineScope()
    
    // Check permissions on start and update sync status
    LaunchedEffect(Unit) {
        permissionsGranted = healthConnectManager.checkPermissions()
        if (permissionsGranted) {
            syncStatus = "✓ Auto-sync enabled (every 15 min)"
        } else {
            syncStatus = "Waiting for permissions..."
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "HeartGuard",
            style = MaterialTheme.typography.headlineLarge,
            color = MaterialTheme.colorScheme.primary
        )
        
        Spacer(modifier = Modifier.height(8.dp))
        
        Text(
            text = "Health Connect Sync",
            style = MaterialTheme.typography.bodyLarge
        )

        Spacer(modifier = Modifier.height(32.dp))

        if (!permissionsGranted) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.errorContainer
                )
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "⚠️ Permissions Required",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onErrorContainer
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Grant permissions to enable automatic sync",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
            
            Spacer(modifier = Modifier.height(16.dp))
            
            Button(
                onClick = {
                    onRequestPermissions()
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Grant Health Connect Permissions")
            }
            
            Spacer(modifier = Modifier.height(8.dp))
            
            OutlinedButton(
                onClick = {
                    scope.launch {
                        permissionsGranted = healthConnectManager.checkPermissions()
                        if (permissionsGranted) {
                            syncStatus = "✓ Auto-sync enabled (every 15 min)"
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Check Permissions Again")
            }
        } else {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer
                )
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "✓ Auto-Sync Active",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = syncStatus,
                        style = MaterialTheme.typography.bodyMedium
                    )
                    
                    lastSyncData?.let { data ->
                        Spacer(modifier = Modifier.height(12.dp))
                        Text("Last Sync Data:", style = MaterialTheme.typography.labelLarge)
                        Text("Steps: ${data.steps ?: "—"}")
                        Text("Heart Rate: ${data.heartRate ?: "—"} bpm")
                        Text("Sleep: ${data.sleepHours ?: "—"} hrs")
                        Text("SpO2: ${data.spo2 ?: "—"}%")
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Button(
                onClick = {
                    isLoading = true
                    scope.launch {
                        try {
                            val data = healthConnectManager.readHealthData()
                            lastSyncData = data
                            val response = apiClient.syncHealthData(data)
                            syncStatus = if (response.isSuccessful) {
                                "✓ Manual sync at ${System.currentTimeMillis()}\nAuto-sync: every 15 min"
                            } else {
                                "✗ Sync failed: ${response.code()}\nAuto-sync: every 15 min"
                            }
                        } catch (e: Exception) {
                            syncStatus = "✗ Error: ${e.message}\nAuto-sync: every 15 min"
                        } finally {
                            isLoading = false
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth(),
                enabled = !isLoading
            ) {
                Text(if (isLoading) "Syncing..." else "Sync Now (Manual)")
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = "Data syncs automatically every 15 minutes in background",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

@Composable
fun HeartGuardTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = androidx.compose.ui.graphics.Color(0xFFEF4444),
            primaryContainer = androidx.compose.ui.graphics.Color(0xFFFFEBEE)
        ),
        content = content
    )
}
