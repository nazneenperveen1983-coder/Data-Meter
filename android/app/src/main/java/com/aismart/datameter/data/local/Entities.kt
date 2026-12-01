package com.aismart.datameter.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "daily_usage")
data class DailyUsageEntity(
    @PrimaryKey
    val date: String, // yyyy-MM-dd
    val timestamp: Long,
    val sim1Bytes: Long,
    val sim2Bytes: Long,
    val mobileAggregateBytes: Long,
    val wifiBytes: Long,
    val uploadBytes: Long,
    val downloadBytes: Long,
    val dataSource: String, // "system" | "manual" | "demo"
    val isCorrection: Boolean = false,
    val notes: String? = null,
    val lastSyncedAt: Long
)
