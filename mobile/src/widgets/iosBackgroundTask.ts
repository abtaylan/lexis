// src/widgets/iosBackgroundTask.ts — uygulama kapalıyken iOS widget'ını tazeler.
//
// Backend günün kelimesini cron ile değiştiriyor ve access token 1 saatte
// doluyor; widget (Swift) tek başına API'ye gidemez. Bu yüzden iOS'un
// BGTaskScheduler'ı (expo-background-task) ile arada bir uygulama JS'i
// uyandırılır, kelime çekilir ve App Group'a yazılır. iOS çalıştırma zamanını
// kendisi seçer (genelde günde birkaç kez); garanti verilmez, widget son
// yazılan kelimeyi göstermeye devam eder. Sadece iOS.
import { Platform } from 'react-native';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';

const TASK_NAME = 'lexis-widget-refresh';

if (Platform.OS === 'ios') {
  // defineTask global kapsamda (uygulama girişinde) çağrılmalı.
  TaskManager.defineTask(TASK_NAME, async () => {
    try {
      const { syncWidgets } = require('./syncWidgets');
      await syncWidgets();
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });

  (async () => {
    try {
      const registered = await TaskManager.isTaskRegisteredAsync(TASK_NAME);
      if (!registered) {
        await BackgroundTask.registerTaskAsync(TASK_NAME, { minimumInterval: 6 * 60 }); // dakika
      }
    } catch {
      // arka plan görevi kapalı / simülatör: sessizce geç
    }
  })();
}
