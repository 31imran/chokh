package com.imran.amarjanala;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppLovinMaxPlugin.class); // AppLovin MAX bridge (stub, see plugin TODOs)
        registerPlugin(AppUpdaterPlugin.class); // GitHub Releases in-app updater
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
