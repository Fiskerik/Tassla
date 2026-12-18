-- Install separately as postgres after approval. Server dates handle DST.
select cron.schedule('daily-poll-retention', '*/10 * * * *', $$select private.purge_daily_poll();$$);
