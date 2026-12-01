package com.aismart.datameter.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [DailyUsageEntity::class],
    version = 1,
    exportSchema = false
)
abstract class DataMeterDatabase : RoomDatabase() {
    abstract fun dailyUsageDao(): DailyUsageDao

    companion object {
        @Volatile
        private var INSTANCE: DataMeterDatabase? = null

        fun getInstance(context: Context): DataMeterDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    DataMeterDatabase::class.java,
                    "ai_smart_data_meter.db"
                ).build().also { INSTANCE = it }
            }
        }
    }
}
