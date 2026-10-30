package com.gokturkdergisi.app;
import android.content.Intent;
import android.provider.CalendarContract;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name="NewsCalendar")
public class NewsCalendarPlugin extends Plugin {
    @PluginMethod public void addEvent(PluginCall call) {
        try {
            long start=Long.parseLong(call.getString("start","0")), end=Long.parseLong(call.getString("end","0"));
            if(start<=0||end<=start) {call.reject("Etkinlik tarihi geçersiz.");return;}
            Intent intent=new Intent(Intent.ACTION_INSERT).setData(CalendarContract.Events.CONTENT_URI)
                .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME,start).putExtra(CalendarContract.EXTRA_EVENT_END_TIME,end)
                .putExtra(CalendarContract.Events.TITLE,call.getString("title","Göktürk Etkinliği"))
                .putExtra(CalendarContract.Events.EVENT_LOCATION,call.getString("location",""))
                .putExtra(CalendarContract.Events.DESCRIPTION,call.getString("description",""));
            getActivity().startActivity(intent);call.resolve();
        }catch(Exception error){call.reject("Takvim uygulaması açılamadı. Takvim dosyasını indir seçeneğini kullanabilirsiniz.",error);}
    }
}
