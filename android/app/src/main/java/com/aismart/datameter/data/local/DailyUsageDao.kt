package com.aismart.datameter.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface DailyUsageDao {
    @Query("SELECT * FROM daily_usage ORDER BY date ASC")
    fun observeAllRecords(): Flow<List<DailyUsageEntity>>

    @Query("SELECT * FROM daily_usage ORDER BY date ASC")
    suspend fun getAllRecords(): List<DailyUsageEntity>

    @Query("SELECT * FROM daily_usage WHERE date = :date LIMIT 1")
    suspend fun getRecordByDate(date: String): DailyUsageEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertRecord(record: DailyUsageEntity)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertAll(records: List<DailyUsageEntity>)

    @Query("DELETE FROM daily_usage WHERE date < :cutoffDate")
    suspend fun deleteOlderThan(cutoffDate: String)

    @Query("DELETE FROM daily_usage WHERE dataSource = :source")
    suspend fun deleteBySource(source: String)
}
